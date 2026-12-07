export interface ChaseCameraState {
    heading: number;
    drift: number;
    altitude: number;
    velocityX: number;
    velocityY: number;
}

export interface ChaseCameraInput {
    unitX: number;
    unitY: number;
    unitTurn: number;
    altitude: number;
    stepX: number;
    stepY: number;
    shakeX: number;
    shakeY: number;
    turnKick: number;
    xsize: number;
    ysize: number;
}

export interface ChaseCameraTuning {
    tilt: number;
    distance: number;
    screenOffset: number;
    headingTau: number;
    swingTau: number;
    maxTilt: number;
}

const fullTurn = 4096;
const nativeFocus = 512;
const fullDriftTilt = 8;
const jumpDistance = 400;
const maxElapsed = 0.1;
const velocityTau = 0.15;
const standStillSpeed = 30;
const turnKickGain = 0.25;

export function chaseCameraStep(
    previous: ChaseCameraState | null,
    input: ChaseCameraInput,
    tuning: ChaseCameraTuning,
    elapsed: number,
) {
    const jumped = previous === null || Math.abs(input.stepX) > jumpDistance || Math.abs(input.stepY) > jumpDistance;
    const state: ChaseCameraState = previous === null || jumped
        ? { heading: input.unitTurn, drift: 0, altitude: input.altitude, velocityX: 0, velocityY: 0 }
        : { ...previous };
    const step = jumped ? 0 : Math.min(elapsed, maxElapsed);
    const swingGain = 1 - Math.exp(-step / tuning.swingTau);
    const velocityGain = 1 - Math.exp(-step / velocityTau);
    const headingError = ((input.unitTurn - state.heading) % fullTurn + fullTurn * 1.5) % fullTurn - fullTurn / 2;
    state.heading += headingError * (1 - Math.exp(-step / tuning.headingTau)) + input.turnKick * turnKickGain;
    state.heading = (state.heading % fullTurn + fullTurn) % fullTurn;
    state.velocityX += (input.stepX / Math.max(step, 0.001) - state.velocityX) * velocityGain;
    state.velocityY += (input.stepY / Math.max(step, 0.001) - state.velocityY) * velocityGain;
    state.altitude += (input.altitude - state.altitude) * swingGain;

    // The native view looks along (-sin, -cos) of its turn angle on the map.
    const aheadX = -Math.sin(state.heading / fullTurn * 2 * Math.PI);
    const aheadY = -Math.cos(state.heading / fullTurn * 2 * Math.PI);
    const speedSquared = state.velocityX ** 2 + state.velocityY ** 2;
    state.drift += ((speedSquared > standStillSpeed ** 2
        ? (aheadX * state.velocityY - aheadY * state.velocityX) ** 2 / speedSquared
        : 0) - state.drift) * swingGain;

    const tilt = Math.min(tuning.tilt + (fullDriftTilt - tuning.tilt) * state.drift, tuning.maxTilt) * Math.PI / 180;
    const mapUnitsPerZoom = nativeFocus / input.xsize;
    // The native view axis meets the reference altitude at the focus, so a higher mechos needs a focus farther ahead and a longer zoom.
    const screenOffset = tuning.screenOffset * input.ysize / 2 * (1 - state.drift);
    const focusAhead = screenOffset * tuning.distance * mapUnitsPerZoom / (nativeFocus * Math.cos(tilt) + screenOffset * Math.sin(tilt))
        + state.altitude * Math.tan(tilt);
    return {
        state,
        view: {
            turnAngle: Math.round(state.heading) % fullTurn,
            slopeAngle: -Math.round(tilt / (2 * Math.PI) * fullTurn),
            viewX: Math.round(input.unitX + aheadX * focusAhead + input.shakeX),
            viewY: Math.round(input.unitY + aheadY * focusAhead + input.shakeY),
            z: Math.max(1, Math.round(tuning.distance + state.altitude / Math.cos(tilt) / mapUnitsPerZoom)),
        },
    };
}

// Run: node -e "import('./app/src/addons/chase-camera-model.ts').then((model) => model.selfCheck())"
export function selfCheck() {
    const tuning: ChaseCameraTuning = { tilt: 48, distance: 700, screenOffset: 0.64, headingTau: 0.21, swingTau: 0.68, maxTilt: Infinity };
    const still: ChaseCameraInput = { unitX: 1000, unitY: 1000, unitTurn: 0, altitude: 0, stepX: 0, stepY: 0, shakeX: 0, shakeY: 0, turnKick: 0, xsize: 1280, ysize: 720 };
    const check = (condition: boolean, message: string) => {
        if (!condition) {
            throw new Error(message);
        }
    };
    const run = (input: ChaseCameraInput, seconds: number, rate: number, speedX = 0, speedY = 0, from = chaseCameraStep(null, still, tuning, 0), usedTuning = tuning) => {
        let result = from;
        let distanceX = 0;
        let distanceY = 0;
        for (let time = 0; time < seconds - 1e-9; time += 1 / rate) {
            const elapsed = Math.min(1 / rate, seconds - time);
            const stepX = Math.round(distanceX + speedX * elapsed) - Math.round(distanceX);
            const stepY = Math.round(distanceY + speedY * elapsed) - Math.round(distanceY);
            distanceX += speedX * elapsed;
            distanceY += speedY * elapsed;
            result = chaseCameraStep(result.state, { ...input, stepX, stepY }, usedTuning, elapsed);
        }
        return result;
    };
    const screenY = (input: ChaseCameraInput, view: { slopeAngle: number, viewY: number, z: number }) => {
        const tilt = -view.slopeAngle / fullTurn * 2 * Math.PI;
        const ahead = view.viewY - input.unitY;
        return nativeFocus * (ahead * Math.cos(tilt) + input.altitude * Math.sin(tilt))
            / (ahead * Math.sin(tilt) - input.altitude * Math.cos(tilt) + nativeFocus * view.z / input.xsize);
    };

    for (const rate of [20, 60]) {
        const turned = run({ ...still, unitTurn: 1024 }, 0.21, rate).state.heading / 1024;
        check(Math.abs(turned - 0.632) < 0.05, `step turn at ${rate}: ${turned}`);

        const forward = run(still, 3, rate, 0, -200);
        const backward = run(still, 3, rate, 0, 200);
        check(forward.state.drift < 0.01 && backward.state.drift < 0.01, `drift along the heading at ${rate}`);
        check(forward.view.slopeAngle === -546, `straight tilt at ${rate}: ${forward.view.slopeAngle}`);
        check(forward.view.viewY === run(still, 3, rate, 0, -50).view.viewY, `focus depends on speed at ${rate}`);
        check(Math.abs(screenY(still, forward.view) + 0.64 * 360) < 3, `mechos screen point at ${rate}: ${screenY(still, forward.view)}`);
        const tall = { ...still, ysize: 960 };
        check(Math.abs(screenY(tall, run(tall, 3, rate, 0, -200).view) + 0.64 * 480) < 3, `mechos screen point in a tall window at ${rate}`);

        const sideways = run(still, 3, rate, 200, 0);
        check(Math.abs(sideways.view.slopeAngle / fullTurn * 360 + 8) < 3, `sideways tilt at ${rate}: ${sideways.view.slopeAngle}`);
        check(Math.abs(sideways.view.viewY - still.unitY) < 5, `sideways focus at ${rate}: ${sideways.view.viewY}`);

        check(run(still, 3, rate).state.drift === 0, `drift while standing still at ${rate}`);
        check(run(still, 3, rate, 3, 3).state.drift === 0, `drift while creeping at ${rate}`);

        const low = { ...still, altitude: 20 };
        const high = { ...still, altitude: 200 };
        const lowY = screenY(low, run(low, 6, rate).view);
        const highY = screenY(high, run(high, 6, rate).view);
        check(Math.abs(lowY - highY) < 0.02 * 720, `altitude screen point at ${rate}: ${lowY} ${highY}`);
        const jump = chaseCameraStep(run(low, 6, rate).state, high, tuning, 1 / rate);
        check(screenY(high, jump.view) > lowY + 50, `jump moves the mechos up at ${rate}`);
        check(Math.abs(screenY(high, run(high, 3, rate, 0, 0, jump).view) - lowY) < 0.02 * 720, `jump returns at ${rate}`);

        const limited = run(still, 3, rate, 0, -200, undefined, { ...tuning, maxTilt: 30 });
        check(limited.view.slopeAngle === -341, `tilt limit at ${rate}: ${limited.view.slopeAngle}`);

        const kicked = chaseCameraStep(forward.state, { ...still, turnKick: 1200 }, tuning, 1 / rate);
        check(kicked.view.turnAngle > 200, `turn impulse at ${rate}: ${kicked.view.turnAngle}`);
        const settled = run(still, 0.21, rate, 0, 0, kicked).state.heading / kicked.state.heading;
        check(Math.abs(settled - 0.368) < 0.05, `turn impulse decay at ${rate}: ${settled}`);
    }

    const start = chaseCameraStep(null, { ...still, unitTurn: 1024 }, tuning, 0);
    check(start.state.heading === 1024, "switch on takes the mechos heading");
    const turning = chaseCameraStep(start.state, { ...still, unitTurn: 2048 }, tuning, 0.05);
    check(turning.state.heading < 2048, "heading lags");
    const turningAngle = turning.state.heading / fullTurn * 2 * Math.PI;
    check(Math.abs((turning.view.viewX - still.unitX) * Math.cos(turningAngle) - (turning.view.viewY - still.unitY) * Math.sin(turningAngle)) < 1,
        "the mechos stays on the screen centre line while the heading lags");
    check(chaseCameraStep(turning.state, { ...still, unitTurn: 2048, stepX: 401 }, tuning, 0.05).state.heading === 2048, "jump takes the mechos heading");
    check(chaseCameraStep(start.state, { ...still, unitTurn: 2048 }, tuning, 5).state.heading
        === chaseCameraStep(start.state, { ...still, unitTurn: 2048 }, tuning, 0.1).state.heading, "one update counts at most 100 ms");
    const shaken = chaseCameraStep(start.state, { ...still, unitTurn: 1024, shakeX: 7, shakeY: -5 }, tuning, 0.05).view;
    check(shaken.viewX === start.view.viewX + 7 && shaken.viewY === start.view.viewY - 5, "vibration shifts the view");
    console.log("chase camera self-check passed");
}
