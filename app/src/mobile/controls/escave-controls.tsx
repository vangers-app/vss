import { useContext, useEffect, useRef } from "preact/hooks";
import { BridgeContext } from "../bridge";
import { UIType } from "../api";
import type { SidePanelState } from "../../addons/side-panel";
import { t } from "../i18n";
import { MenuDown, Escape, MenuUp } from "./keys";
import { tapKey } from "./key-control";
import { bindMouseControl } from "./mouse";
import { ScanCode } from "./sdl-scancodes";
import { PanelButton, PanelScroll, PanelTopic, SidePanel } from "./side-panel";
import askUrl from "../../assets/chat.png";
import menuUrl from "../../assets/cog.png";

export function EscaveControls(props: {
    setUiType: (uiType: UIType) => void,
    panel: SidePanelState | null,
}) {
    const bridge = useContext(BridgeContext);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (rootRef === null || rootRef.current === null) {
            return;
        }

        return bindMouseControl(rootRef.current, bridge);
    }, [bridge, rootRef]);

    if (props.panel !== null) {
        return <div ref={rootRef} class="w-full h-full">
            <EscavePanel panel={props.panel} />
        </div>;
    }

    return <div ref={rootRef} class="w-full h-full">
        <Escape class="absolute cl-0 ct-0" />
        <MenuUp class="absolute cl-0 cb-2" />
        <MenuDown class="absolute cl-0 cb-0" />
    </div>;
}

function EscavePanel(props: { panel: SidePanelState }) {
    const bridge = useContext(BridgeContext);
    const { text, questions, questionIndex, canAsk } = props.panel;
    // t() is a hook, so it stays out of the condition that selects the button
    const menuLabel = t("menu");
    const askLabel = t("ask");

    const lines = questions.length > 0 ? questions.split("\n") : [];
    const firstSubject = lines.findIndex((line) => line[0] === "\t");
    // The ask button takes the place of the menu button while the engine has a question menu:
    // its questions button and its next phrase button on the 2D screen end the choice.
    return <SidePanel panel={props.panel} buttonsBelow buttons={lines.length > 0 ?
        <PanelButton label={askLabel} image={askUrl} disabled={!canAsk}
            onSelect={() => tapKey(ScanCode.SDL_SCANCODE_RETURN, bridge)} /> :
        <PanelButton label={menuLabel} image={menuUrl} onSelect={() => tapKey(ScanCode.SDL_SCANCODE_ESCAPE, bridge)} />}>
        <PanelScroll center><p>{text}</p></PanelScroll>
        {lines.length > 0 &&
            <PanelScroll maxHeight="60%">
                {lines.map((line, index) => line[0] === "\t" ?
                    <PanelTopic label={line.substring(1)}
                        selected={index - firstSubject === questionIndex}
                        onSelect={() => bridge.native.sendAction("side-panel", index - firstSubject + "")} /> :
                    <p>{line}</p>)}
            </PanelScroll>}
    </SidePanel>;
}
