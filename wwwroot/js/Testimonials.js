const carousels = new WeakMap();

export function initialize(element) {
    if (!element || carousels.has(element)) return;

    const state = {
        paused: false,
        speed: 35, // pixels per second
        lastTime: 0,
        animationFrame: null
    };

    const getLoopWidth = () => element.scrollWidth / 2;

    const animate = (time) => {
        if (!state.lastTime) state.lastTime = time;

        const delta = Math.min(time - state.lastTime, 50);
        state.lastTime = time;

        if (!state.paused) {
            element.scrollLeft += state.speed * delta / 1000;

            const loopWidth = getLoopWidth();

            if (loopWidth > 0 && element.scrollLeft >= loopWidth) {
                element.scrollLeft -= loopWidth;
            }
        }

        state.animationFrame = requestAnimationFrame(animate);
    };

    const pause = () => {
        state.paused = true;
    };

    const resume = () => {
        state.paused = false;
    };

    element.addEventListener("mouseenter", pause);
    element.addEventListener("mouseleave", resume);
    element.addEventListener("touchstart", pause);
    element.addEventListener("touchend", resume);
    element.addEventListener("focusin", pause);
    element.addEventListener("focusout", resume);

    state.cleanup = () => {
        element.removeEventListener("mouseenter", pause);
        element.removeEventListener("mouseleave", resume);
        element.removeEventListener("touchstart", pause);
        element.removeEventListener("touchend", resume);
        element.removeEventListener("focusin", pause);
        element.removeEventListener("focusout", resume);
    };

    state.animationFrame = requestAnimationFrame(animate);

    carousels.set(element, state);
}

export function scroll(element, direction) {
    const state = carousels.get(element);
    if (!element || !state) return;

    state.paused = true;

    const loopWidth = element.scrollWidth / 2;
    const step = Math.min(element.clientWidth * 0.7, 320);

    let target = element.scrollLeft + (direction * step);

    // Wrap around at the duplicated track boundary.
    if (target >= loopWidth) {
        target -= loopWidth;
    } else if (target < 0) {
        target += loopWidth;
    }

    element.scrollTo({
        left: target,
        behavior: "smooth"
    });

    // Resume after the user has had time to browse.
    clearTimeout(state.resumeTimer);

    state.resumeTimer = setTimeout(() => {
        state.paused = false;
    }, 2500);
}

export function dispose(element) {
    const state = carousels.get(element);
    if (!state) return;

    cancelAnimationFrame(state.animationFrame);
    clearTimeout(state.resumeTimer);
    state.cleanup();

    carousels.delete(element);
}