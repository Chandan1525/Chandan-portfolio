// Three's raycaster can intersect hidden objects during a flight transition.
export function canInteract(event, room) {
    if (room !== 'about' || event.delta > 8) return false;
    for (let object = event.object; object; object = object.parent) {
        if (!object.visible) return false;
    }
    return true;
}
