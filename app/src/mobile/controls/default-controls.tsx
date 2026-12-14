import { useContext, useEffect, useRef, useState } from "preact/hooks";
import { BridgeContext } from "../bridge";
import { UIType } from "../api";
import type { SidePanelState } from "../../addons/side-panel";
import { CalendarButton, InappOpen, Lang, QuestionButton, SizeToggle, Telegram, TextInput } from "./keys";
import { tapKey } from "./key-control";
import { bindMouseControl } from "./mouse";
import { t } from "../i18n";
import { ScanCode } from "./sdl-scancodes";
import { PanelButton, panelParagraphStyle, PanelScroll, PanelTitle, SidePanel } from "./side-panel";
import forwardUrl from "../../assets/down.png";
import backUrl from "../../assets/up.png";
import startUrl from "../../assets/check.png";

const showDebugButton = false;

export function DefaultControls(props: {
    setUiType: (uiType: UIType) => void,
    showLang: boolean,
    showSizeToggle: boolean,
    showSocial: boolean,
    showTextInput: boolean,
    showNetworkCalendar: boolean,
    panel: SidePanelState | null,
}) {
    const bridge = useContext(BridgeContext);
    const rootRef = useRef<HTMLDivElement>(null);

    const [showDebugInfo, setShowDebugInfo] = useState<boolean>(false);
    const [networkGamesCount, setNetworkGamesCount] = useState<number>(0);

    useEffect(() => {
        if (rootRef === null || rootRef.current === null) {
            return;
        }

        return bindMouseControl(rootRef.current, bridge);
    }, [bridge, rootRef]);

    useEffect(() => {
        if (props.showNetworkCalendar) {
            getNetworkGamesCount()
                .then(setNetworkGamesCount)
                .catch(console.error);
        }
    }, [props.showNetworkCalendar]);

    if (props.panel !== null) {
        return <div ref={rootRef} class="w-full h-full">
            <StoryPanel panel={props.panel} />
        </div>;
    }

    const debugText = showDebugInfo ?
        JSON.stringify(bridge, null, 2) : null;

    return <div ref={rootRef} class="w-full h-full">
        <InappOpen class="absolute cl-0 ct-0"
            onButtonUp={() => props.setUiType("inapp")} />
        {props.showSizeToggle && <SizeToggle class="absolute cl-0 ct-2" />}
        {props.showTextInput && <TextInput class="absolute cl-2 ct-0" position={bridge.rendererHeight - 100} />}
        {props.showLang && <Lang class="absolute cr-0 ct-2" />}
        {props.showSocial && <Telegram class="absolute cr-0 t-0" />}
        {props.showNetworkCalendar && <div class="absolute cl-0 cb-0">
            <CalendarButton onButtonUp={() => {
                props.setUiType("calendar");
            }} />
            {networkGamesCount > 0 &&
                <div class="bg-red-500 rounded-full flex items-center justify-center
                    absolute right-0 top-0 cw-0.5 ch-0.5 text-white
                    font-bold">
                    {networkGamesCount}
                </div>
            }
        </div>}
        {debugText && <textarea readOnly={true}
            class="absolute left-0 top-0 bottom-0 right-0 debug-text" value={debugText} />}
        {showDebugButton && <QuestionButton class="absolute cr-0 cb-0" onButtonUp={() => {
            setShowDebugInfo(!showDebugInfo);
        }} />}
    </div>;
}

function StoryPanel(props: { panel: SidePanelState }) {
    const bridge = useContext(BridgeContext);
    const { text, storyFirstPage, storyActions: actions } = props.panel;

    return <SidePanel panel={props.panel}
        buttons={<>
            <PanelButton label={t("back")} image={backUrl} rotate={-90} disabled={(actions & 1) === 0}
                // The engine has no page before the first one, the panel leaves the story there.
                onSelect={() => tapKey(storyFirstPage ?
                    ScanCode.SDL_SCANCODE_ESCAPE : ScanCode.SDL_SCANCODE_LEFT, bridge)} />
            <PanelButton label={t("forward")} image={forwardUrl} rotate={-90} disabled={(actions & 2) === 0}
                onSelect={() => tapKey(ScanCode.SDL_SCANCODE_RIGHT, bridge)} />
            <PanelButton label={t("start")} image={startUrl} disabled={(actions & 4) === 0}
                onSelect={() => tapKey(ScanCode.SDL_SCANCODE_SPACE, bridge)} />
        </>}>
        <PanelScroll key={text} center>
            {text.split("\n").map((line) => line[0] === "\t" ?
                <PanelTitle label={line.substring(1)} /> :
                <p style={panelParagraphStyle}>{line}</p>)}
        </PanelScroll>
    </SidePanel>;
}

async function getNetworkGamesCount(): Promise<number> {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);

    const response = await fetch("https://d5doclq1iiav7jvf299a.apigw.yandexcloud.net/get?start=" + start.getTime());
    const json = await response.json();
    if (json.success === false) {
        return 0;
    }

    return json.documents.length;
}
