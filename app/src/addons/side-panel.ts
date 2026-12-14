import { state } from "./state";
import ui from "./ui";
import vss, { VssScaledScreenQuant } from "./vss";

// ACI_ANSWER_PANEL and ACI_PRICE_PANEL in src/actint/a_consts.h
const answerPanel = 2;
const pricePanel = 3;

// What the interface draws beside the scaled 2D screen. kind "none": no panel.
export interface SidePanelState {
    kind: "none" | "advisor" | "shop" | "story",
    // Where the engine draws the scaled 2D screen: -1 left edge of the window, 0 center, 1 right edge
    align: -1 | 0 | 1,
    // The free width beside the 2D screen and the size of the window, in pixels of the engine window
    width: number,
    windowWidth: number,
    windowHeight: number,
    // advisor: the phrase, shop: the lines of the price panel, story: the title and the page.
    // A line that starts with a tab is a two color line (shop) or the title (story).
    text: string,
    // One line for each item of the question menus, a subject line starts with a tab
    questions: string,
    questionIndex: number,
    canAsk: boolean,
    // What Avi00 shows: 1 the picture of the item, 2 its description, 0 nothing (vss_bridge_getShopAvi)
    shopAvi: number,
    // The offset of the top left pixel of the item clip in the 800x600 frame
    shopAviOffset: number,
    storyFirstPage: boolean,
    // The buttons that the engine accepts now: 1 back, 2 forward, 4 start
    storyActions: number,
}

const hidden: SidePanelState = {
    kind: "none",
    align: 0,
    width: 0,
    windowWidth: 0,
    windowHeight: 0,
    text: "",
    questions: "",
    questionIndex: -1,
    canAsk: true,
    shopAvi: 1,
    shopAviOffset: 0,
    storyFirstPage: false,
    storyActions: -1,
};

export function init() {
    // SAFETY: empty, so that the first state always goes out. The interface can hold
    // a panel of the listeners that initScripts replaced.
    let sent = "";
    let kind: SidePanelState["kind"] = "none";
    let failed = false;

    function send(panel: SidePanelState) {
        kind = panel.kind;
        const json = JSON.stringify(panel);
        if (json !== sent) {
            sent = json;
            ui.sendObject({ type: "side_panel", panel });
        }
    }

    // The engine sends this quant for each frame of the scaled 2D screen, so the interface
    // gets a new state in the frame that shows it.
    vss.addQuantListener("scaled_screen", (payload) => {
        let panel = hidden;
        try {
            ui.actions("side-panel").forEach(act);
            panel = read(payload);
        } catch (error) {
            // SAFETY: an exception in a listener stops the engine. Without the panel
            // the interface shows its on-screen buttons.
            if (!failed) {
                failed = true;
                console.error("side-panel:", error);
            }
        }
        send(panel);
        return { align: panel.align };
    });

    // SAFETY: the engine leaves the scaled renderer without one more scaled_screen quant,
    // so the last state would keep the panel over the 3D game, and an action of the last
    // frame would wait for the next 2D screen.
    vss.addQuantListener("scaled_renderer", (payload) => {
        if (!payload.enabled) {
            ui.actions("side-panel");
            send(hidden);
        }
    });

    // The advisor panel has no button that clears the question menu, so the engine closes it
    // at the second press of its questions button and after an answer.
    vss.addQuantListener("question_menu", () => ({ close: kind === "advisor" }));
}

// An action of the user that has no key (Api.sendAction("side-panel", action)):
// "info" switches the item clip of the shop, a number selects the question with this index.
// SAFETY: the action runs inside XGR_Screen::flip, so it must not open a game file:
// an asynchronous file_open listener unwinds the wasm stack (ADR-0005).
function act(action: string) {
    if (action === "info") {
        if (state().uiType === "shop") {
            vss.toggleShopAvi();
        }
    } else if (state().uiType === "escave") {
        vss.setQuestionIndex(Number.parseInt(action));
    }
}

function read(payload: VssScaledScreenQuant): SidePanelState {
    const storage = state().storage;
    // SAFETY: XGR_Screen::flip fits the renderer to the window with this scale
    const scale = Math.min(payload.windowWidth / payload.rendererWidth,
        payload.windowHeight / payload.rendererHeight);
    const width = payload.windowWidth - payload.screenWidth * scale;
    if (storage["ui.escave.panel"] === "off" || width < payload.windowHeight / 2) {
        return hidden;
    }

    const shown: SidePanelState = {
        ...hidden,
        align: storage["ui.escave.side"] === "right" ? 1 : -1,
        width,
        windowWidth: payload.windowWidth,
        windowHeight: payload.windowHeight,
    };
    switch (state().uiType) {
        case "escave":
            return {
                ...shown,
                kind: "advisor",
                text: vss.getInfoPanelText(answerPanel),
                questions: vss.getQuestions(),
                questionIndex: vss.getQuestionIndex(),
                canAsk: failOpen(vss.canAskQuestion, true),
            };
        case "shop":
            return {
                ...shown,
                kind: "shop",
                text: vss.getInfoPanelText(pricePanel),
                shopAvi: failOpen(vss.getShopAvi, 1),
                shopAviOffset: vss.getShopAviOffset(),
            };
        case "main-menu": {
            const text = vss.getStoryText();
            return text.length === 0 ? hidden : {
                ...shown,
                kind: "story",
                text,
                storyFirstPage: vss.isStoryFirstPage(),
                storyActions: failOpen(vss.getStoryActions, -1),
            };
        }
        default:
            return hidden;
    }
}

// SAFETY: a wasm without a state export must not lock a screen, so its buttons stay enabled
function failOpen<T>(read: () => T, enabled: T): T {
    try {
        return read();
    } catch (error) {
        return enabled;
    }
}
