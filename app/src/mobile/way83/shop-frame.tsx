import { RefObject } from "preact";
import { useContext, useEffect, useRef, useState } from "preact/hooks";
import { shopClip, shopFrame, shopZoom } from "../../frame-info";
import { BridgeContext } from "../bridge";
import { QuestionButton, ZoomButton } from "../controls/keys";
import { bindFrameMouseControl, bindMouseControl } from "../controls/mouse";
import { fromHex } from "../../encoder";
import { UIType } from "../api";
import type { SidePanelState } from "../../addons/side-panel";
import { t } from "../i18n";
import {
    PanelButton, PanelScroll, PanelValueLine, SidePanel, panelPictureWidth, panelSize,
} from "../controls/side-panel";
import infoUrl from "../../assets/question.png";

const aspect = shopZoom.width / shopZoom.height;

export function ShopFrame(props: {
    setUiType: (uiType: UIType) => void,
    panel: SidePanelState | null,
}) {
    const bridge = useContext(BridgeContext);
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [zoomed, setZoomed] = useState<boolean>(false);
    // The canvas loop below outlives a render, so it reads the last panel state from here
    const panelRef = useRef(props.panel);
    panelRef.current = props.panel;

    useEffect(() => {
        if (canvasRef === null || canvasRef.current === null) {
            return;
        }

        let live = true;
        const canvas = canvasRef.current;
        // The part of the 800x600 screen that the canvas shows: the item clip in the side panel
        function view() {
            if (panelRef.current === null) {
                return shopZoom;
            }
            const offset = panelRef.current.shopAviOffset;
            return { left: offset % 800, top: Math.floor(offset / 800), ...shopClip };
        }
        canvas.width = view().width;
        canvas.height = view().height;

        function update() {
            if (!live) {
                return;
            }

            if (canvas.classList.contains("hidden")) {
                requestAnimationFrame(update);
                return;
            }

            const data = new Uint8ClampedArray(fromHex(bridge.native.getShopFrame()));
            canvas.getContext("2d")?.putImageData(
                new ImageData(data, shopFrame.width, shopFrame.height),
                shopFrame.left - view().left, shopFrame.top - view().top);
            requestAnimationFrame(update);
        }

        requestAnimationFrame(update);

        const unbind = bindFrameMouseControl(canvas, bridge,
            () => ({ x: view().left, y: view().top }), view());

        return () => {
            live = false;
            unbind();
        };
    }, [bridge, canvasRef, props.panel !== null]);

    useEffect(() => {
        if (rootRef === null || rootRef.current === null) {
            return;
        }

        return bindMouseControl(rootRef.current, bridge);
    }, [bridge, rootRef]);

    if (props.panel !== null) {
        return <div class="w-full h-full" ref={rootRef}>
            <ShopPanel panel={props.panel} canvasRef={canvasRef} />
        </div>;
    }

    const canvasHeight = innerHeight;
    const canvasWidth = innerHeight * aspect;
    const left = 0;

    return <div class="w-full h-full" ref={rootRef}>
        <canvas ref={canvasRef} class={"absolute ct-0 " + (zoomed ? "" : "hidden")}
            style={{
                left: left + "px",
                width: canvasWidth + "px",
                height: canvasHeight + "px",
            }}></canvas>
        <QuestionButton
            onButtonUp={() => bridge.native.sendAction("side-panel", "info")}
            class="absolute cl-0 cb-2" />
        <ZoomButton
            onButtonUp={() => setZoomed( !zoomed)}
            zoomIn={!zoomed}
            class="absolute cl-0 cb-0" />
    </div >;
}

function ShopPanel(props: {
    panel: SidePanelState,
    canvasRef: RefObject<HTMLCanvasElement>,
}) {
    const bridge = useContext(BridgeContext);
    const { text, shopAvi: avi } = props.panel;
    const size = panelSize(props.panel);
    const pictureWidth = panelPictureWidth(size, shopClip.width / shopClip.height);
    // The panel shows the clip with the description text only when it is at least 1.25 times
    // larger than on the 2D screen. The button still switches the clip on the 2D screen.
    // SAFETY: the panel takes all the width beside the 2D screen, so the rest is the screen.
    const zoom = avi === 2 &&
        pictureWidth / shopClip.width >= 1.25 * (window.innerWidth - size.width) / 800;
    return <SidePanel panel={props.panel} buttonsBelow buttons={
        <PanelButton label={t("info")} image={infoUrl} disabled={avi === 0}
            onSelect={() => bridge.native.sendAction("side-panel", "info")} />}>
        <canvas ref={props.canvasRef} class={zoom ? "" : "hidden"}
            style={{ flex: "none", alignSelf: "center", width: pictureWidth + "px" }}></canvas>
        {!zoom && <PanelScroll>
            {text.split("\n").map((line) => line[0] === "\t" ?
                <PanelValueLine text={line.substring(1)} /> : <p>{line}</p>)}
        </PanelScroll>}
    </SidePanel>;
}
