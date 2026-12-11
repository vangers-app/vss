import { useContext, useEffect, useRef, useState } from "preact/hooks";
import { BridgeContext } from "../bridge";
import { UIType } from "../api";
import { t } from "../i18n";
import { MenuDown, Escape, MenuUp } from "./keys";
import { tapKey } from "./key-control";
import { bindMouseControl } from "./mouse";
import { ScanCode } from "./sdl-scancodes";
import { PanelButton, PanelScroll, PanelTopic, SidePanel, useSidePanel } from "./side-panel";
import askUrl from "../../assets/chat.png";
import menuUrl from "../../assets/cog.png";

// ACI_ANSWER_PANEL in src/actint/a_consts.h
const answerPanel = 2;

export function EscaveControls(props: {
    setUiType: (uiType: UIType) => void,
    escave: boolean,
}) {
    const bridge = useContext(BridgeContext);
    const rootRef = useRef<HTMLDivElement>(null);
    const panel = useSidePanel(props.escave);

    useEffect(() => {
        if (rootRef === null || rootRef.current === null) {
            return;
        }

        return bindMouseControl(rootRef.current, bridge);
    }, [bridge, rootRef]);

    if (panel.width > 0) {
        return <div ref={rootRef} class="w-full h-full">
            <EscavePanel side={panel.side} width={panel.width} />
        </div>;
    }

    return <div ref={rootRef} class="w-full h-full">
        <Escape class="absolute cl-0 ct-0" />
        <MenuUp class="absolute cl-0 cb-2" />
        <MenuDown class="absolute cl-0 cb-0" />
    </div>;
}

function EscavePanel(props: { side: "left" | "right", width: number }) {
    const bridge = useContext(BridgeContext);
    const [text, setText] = useState<string>("");
    const [questions, setQuestions] = useState<string>("");
    const [questionIndex, setQuestionIndex] = useState<number>(-1);
    const [canAsk, setCanAsk] = useState<boolean>(true);
    // t() is a hook, so it stays out of the condition that selects the button
    const menuLabel = t("menu");
    const askLabel = t("ask");

    useEffect(() => {
        let frame = requestAnimationFrame(function update() {
            setText(bridge.native.getInfoPanelText(answerPanel));
            setQuestions(bridge.native.getQuestions());
            setQuestionIndex(bridge.native.getQuestionIndex());
            setCanAsk(bridge.native.canAskQuestion());
            frame = requestAnimationFrame(update);
        });
        return () => cancelAnimationFrame(frame);
    }, [bridge]);

    // The panel has no button that clears the question menu, so the engine closes it
    // at the second press of its questions button and after an answer.
    useEffect(() => {
        bridge.native.setQuestionMenuCloses(true);
        return () => bridge.native.setQuestionMenuCloses(false);
    }, [bridge]);

    const lines = questions.length > 0 ? questions.split("\n") : [];
    const firstSubject = lines.findIndex((line) => line[0] === "\t");
    // The ask button takes the place of the menu button while the engine has a question menu:
    // its questions button and its next phrase button on the 2D screen end the choice.
    return <SidePanel side={props.side} width={props.width} buttonsBelow buttons={lines.length > 0 ?
        <PanelButton label={askLabel} image={askUrl} disabled={!canAsk}
            onSelect={() => tapKey(ScanCode.SDL_SCANCODE_RETURN, bridge)} /> :
        <PanelButton label={menuLabel} image={menuUrl} onSelect={() => tapKey(ScanCode.SDL_SCANCODE_ESCAPE, bridge)} />}>
        <PanelScroll center><p>{text}</p></PanelScroll>
        {lines.length > 0 &&
            <PanelScroll maxHeight="60%">
                {lines.map((line, index) => line[0] === "\t" ?
                    <PanelTopic label={line.substring(1)}
                        selected={index - firstSubject === questionIndex}
                        onSelect={() => bridge.native.setQuestionIndex(index - firstSubject)} /> :
                    <p>{line}</p>)}
            </PanelScroll>}
    </SidePanel>;
}
