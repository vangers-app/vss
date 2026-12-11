import { ComponentChildren } from "preact";
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { Bridge, BridgeContext } from "../bridge";
import { getEscavePanel, getEscaveSide } from "./options";
import backgroundUrl from "../../assets/button-back.png";

const orange = "#f0680c";
const yellow = "#ece800";
const minTouchSize = "44px";

// The width of the side panel, 0 when the user turned the panels off or the window has no room
function freeWidth(bridge: Bridge) {
    const width = window.innerWidth - bridge.scaledScreenWidth();
    return getEscavePanel() === "auto" && width >= window.innerHeight / 2 ? width : 0;
}

// Moves the scaled 2D screen to the configured side while active.
// The returned width is 0 when the window has no room for the panel.
export function useSidePanel(active: boolean) {
    const bridge = useContext(BridgeContext);
    const [width, setWidth] = useState<number>(() => freeWidth(bridge));
    const side = getEscaveSide();
    const panel = active && width > 0;

    // The engine changes the renderer size after the resize event of the window,
    // so the width follows the drawn screen each frame.
    useEffect(() => {
        let frame = requestAnimationFrame(function update() {
            setWidth(freeWidth(bridge));
            frame = requestAnimationFrame(update);
        });
        return () => cancelAnimationFrame(frame);
    }, [bridge]);

    // SAFETY: a layout effect, so that the screen does not jump to the center
    // for a frame when the panel of one screen replaces the panel of another.
    useLayoutEffect(() => {
        if (!panel) {
            return;
        }

        bridge.setScaledAlign(side === "left" ? -1 : 1);
        return () => bridge.setScaledAlign(0);
    }, [bridge, panel, side]);

    return { side, width: panel ? width : 0 };
}

// The design is a 277 px panel with 20 px text, so the panel is 13.85 em wide at every size.
// The height bound keeps the three buttons of the story panel inside a very wide window.
function panelFontSize(width: number) {
    return Math.min(width / 13.85, window.innerHeight / 12);
}

export function SidePanel(props: {
    side: "left" | "right",
    width: number,
    buttons: ComponentChildren,
    // Puts the buttons below the content, at the right edge of the panel
    buttonsBelow?: boolean,
    children: ComponentChildren,
}) {
    const row = props.side === "left";
    return <div class="absolute top-0 bottom-0 flex"
        style={{
            [props.side === "left" ? "right" : "left"]: 0,
            width: props.width + "px",
            flexDirection: props.buttonsBelow ? "column" : row ? "row" : "row-reverse",
            gap: "0.4em",
            padding: props.buttonsBelow ? "0.4em 0.3em" :
                row ? "0.4em 0.3em 0.4em 0.7em" : "0.4em 0.7em 0.4em 0.3em",
            background: "#000",
            color: yellow,
            fontSize: panelFontSize(props.width) + "px",
            lineHeight: 1.3,
        }}>
        <div class="flex-1 min-w-0 min-h-0 flex flex-col">{props.children}</div>
        <div class={"flex-none flex " + (props.buttonsBelow ? "flex-row justify-end" :
            "flex-col justify-around")}>
            {props.buttons}
        </div>
    </div>;
}

// The width of the largest picture with the given aspect ratio that fits a panel with buttonsBelow.
// SAFETY: the numbers repeat the paddings and the gap of SidePanel and the size of PanelButton.
export function panelPictureWidth(panelWidth: number, aspect: number) {
    const fontSize = panelFontSize(panelWidth);
    const buttonHeight = Math.max(44, 2.6 * fontSize) + 0.71 * fontSize;
    return Math.min(panelWidth - 0.6 * fontSize, (window.innerHeight - 1.2 * fontSize - buttonHeight) * aspect);
}

// A scroll area of the panel. Without maxHeight it takes the free height.
// center: the lines are centered, as the engine draws its text on the 2D screen.
export function PanelScroll(props: { maxHeight?: string, center?: boolean, children: ComponentChildren }) {
    const drag = useRef({ active: false, moved: false, y: 0 });

    // The browser scrolls by touch itself (class touch-scroll in index.css), a mouse drag needs these handlers.
    function onPointerDown(event: PointerEvent) {
        drag.current = { active: event.pointerType === "mouse", moved: false, y: event.clientY };
    }

    function onPointerMove(event: PointerEvent) {
        const state = drag.current;
        if (!state.active || (event.buttons & 1) === 0) {
            state.active = false;
            return;
        }
        if (!state.moved && Math.abs(event.clientY - state.y) < 5) {
            return;
        }
        state.moved = true;
        (event.currentTarget as HTMLElement).scrollTop -= event.clientY - state.y;
        state.y = event.clientY;
    }

    // The click that ends a mouse drag is not a tap on a child.
    function onClickCapture(event: MouseEvent) {
        if (drag.current.moved) {
            drag.current.moved = false;
            event.stopPropagation();
        }
    }

    return <div class={"min-h-0 flex flex-col " + (props.maxHeight ? "flex-none" : "flex-1")}
        style={{ maxHeight: props.maxHeight }}>
        <div class="touch-scroll overflow-y-auto" style={{ textAlign: props.center ? "center" : undefined }}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onClickCapture={onClickCapture}>
            {props.children}
        </div>
    </div>;
}

export function PanelTitle(props: { label: string }) {
    return <p style={{ color: orange, fontSize: "1.2em", margin: "0.6em 0 0.3em" }}>{props.label}</p>;
}

// A line that the engine draws in two colors (aPutStr32 in src/actint/ascr_fnc.cpp):
// the digits and the $ sign in the color of a selected line, the other characters in white
export function PanelValueLine(props: { text: string }) {
    return <p style={{ color: "#fff" }}>
        {props.text.split(/([0-9$]+)/).map((part, index) =>
            index % 2 === 1 ? <span style={{ color: yellow }}>{part}</span> : part)}
    </p>;
}

export const panelParagraphStyle = { marginBottom: "0.6em" };

export function PanelButton(props: {
    label: string,
    image: string,
    // Degrees clockwise, turns only the icon
    rotate?: number,
    disabled?: boolean,
    onSelect: () => void,
}) {
    const [rotate] = useState<number>(Math.random() * 360);
    return <div onClick={props.disabled ? undefined : props.onSelect}
        class={"flex flex-col items-center text-center " + (props.disabled ? "opacity-30" : "cursor-pointer")}
        style={{ color: orange, fontSize: "0.6em", lineHeight: 1.17 }}>
        <div class="relative"
            style={{ width: `max(${minTouchSize}, 4.33em)`, height: `max(${minTouchSize}, 4.33em)` }}>
            <div class="absolute inset-0"
                style={{
                    backgroundImage: `url(${backgroundUrl})`,
                    backgroundSize: "cover",
                    transform: `rotate(${rotate}deg)`,
                }} />
            <div class="absolute"
                style={{
                    inset: "23%",
                    backgroundImage: `url(${props.image})`,
                    backgroundSize: "contain",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "center",
                    transform: props.rotate ? `rotate(${props.rotate}deg)` : undefined,
                }} />
        </div>
        {props.label}
    </div>;
}

export function PanelTopic(props: { label: string, selected: boolean, onSelect: () => void }) {
    return <div onClick={props.onSelect} class="flex items-center cursor-pointer"
        style={{
            minHeight: minTouchSize,
            borderBottom: "1px dashed #544400",
            ...(props.selected ? {
                paddingLeft: "calc(0.7em - 4px)",
                borderLeft: "4px solid " + orange,
                background: orange + "22",
                color: orange,
            } : {
                paddingLeft: "0.7em",
                color: "#b4ac00",
            }),
        }}>
        {props.label}
    </div>;
}
