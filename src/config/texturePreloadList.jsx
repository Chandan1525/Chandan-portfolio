import { galleryProjects } from './galleryProjects';

/**
 * Texture Preload List - ALL textures for the entire experience
 * Everything loads during the initial preloader for zero stutter when entering rooms.
 */

// Entrance scene textures
export const ENTRANCE_TEXTURES = [
    // Core
    '/textures/paper-texture.webp',
    // Doors
    '/textures/doors/frame_sketch.svg',
    '/textures/doors/door_left_sketch.svg',
    '/textures/doors/door_right_sketch.svg',
    '/textures/doors/handle_left_sketch.svg',
    '/textures/doors/handle_right_sketch.svg',
    '/textures/doors/door_back_left_sketch.webp',
    '/textures/doors/pien.webp',
    // Environment
    '/textures/entrance/bricks.svg',
    '/textures/entrance/stone-path.svg',
    '/textures/entrance/floor_paper.webp',
    '/textures/entrance/ground_floor_4k.webp',
    '/textures/entrance/ground_shadow.svg',
    '/textures/entrance/belka.svg',
    '/textures/entrance/sign.svg',
    // Characters/Objects
    '/textures/entrance/cat_front_body.svg',
    '/textures/entrance/window_sketch.svg',
    '/textures/entrance/wall_bulb.webp',
    '/textures/entrance/wall_bulb_lit.webp',
    '/textures/entrance/avatar_window_body.webp',
    '/textures/entrance/avatar_window_hand.webp',
    '/textures/entrance/tree_sketch.svg',
    '/textures/entrance/mouse_hanging.webp',
    '/textures/entrance/pot_with_duck1.webp',
    '/textures/entrance/bug_sketch.webp',
    '/textures/entrance/speech_bubble.webp',
    // Images
    '/images/ink-splash.webp',
];

// Corridor scene textures
export const CORRIDOR_TEXTURES = [
    // Walls/Floor/Ceiling
    '/textures/corridor/wall_texture.svg',
    '/textures/corridor/kawalekpodlogi.svg',
    '/textures/corridor/texturadoprogow.svg',
    '/textures/corridor/texturadrewnadonozekbiurka.svg',
    '/textures/corridor/ceiling_texture.svg',
    // Double doors (end of corridor)
    '/textures/corridor/doors/frame_sketch.svg',
    '/textures/corridor/doors/doorrleft.svg',
    '/textures/corridor/doors/dorright.svg',
    '/textures/corridor/doors/handle_left_sketch.svg',
    '/textures/corridor/doors/handle_right_sketch.svg',
    '/textures/corridor/doors/pien.webp',
    // Single side doors
    '/textures/corridor/doors/ramkasingledoors.svg',
    '/textures/corridor/doors/klamkadodrzwi.svg',
    '/textures/corridor/doors/backsingledoors.svg',
    '/textures/corridor/doors/drzwiprojekty.svg',
    '/textures/corridor/doors/drzwisocial.svg',
    '/textures/corridor/doors/drzwiabout.svg',
    '/textures/corridor/doors/drzwikontakt.svg',
    '/textures/corridor/doors/drzwiprojekty_painted.webp',
    '/textures/corridor/doors/drzwisocial_painted.webp',
    '/textures/corridor/doors/drzwiabout_painted.webp',
    '/textures/corridor/doors/drzwikontakt_painted.webp',
    // Signs
    '/textures/corridor/pustatabliczka.svg',
    // Decorations
    '/textures/corridor/decorations/while_true_loop.svg',
    '/textures/corridor/decorations/coffee_debug.svg',
    '/textures/corridor/decorations/idea_process.svg',
    '/textures/corridor/decorations/paper_ball.svg',
    '/textures/corridor/decorations/paper_airplane.svg',
    '/textures/corridor/decorations/pencil.svg',
    '/textures/corridor/decorations/coffee_cup.svg',
    // CorridorDecorations - frames, furniture, lamps
    '/textures/corridor/ramkanazdjecieduza.svg',
    '/textures/corridor/ramkanazdjecieduza_painted.webp',
    '/textures/corridor/ramkanazdjeciemala.svg',
    '/textures/corridor/drzewkowdoniczce.svg',
    '/textures/corridor/kratkawentylacyjna.svg',
    '/textures/corridor/kwiatekwdoniczce.svg',
    '/textures/corridor/kratanalampy.svg',
    '/textures/corridor/bokilampy.svg',
    '/textures/corridor/gorastolika.svg',
    '/textures/corridor/szafkaprzod.svg',
    '/textures/corridor/szafkaprzodgora.svg',
    '/textures/corridor/chandan_canvas.svg',
    '/textures/corridor/frame2_programmer.svg',
    '/textures/corridor/frame3_quote.svg',
    // DoorSection extras
    '/textures/corridor/strzalka.svg',
    '/textures/corridor/doors/door_back.webp',
    '/textures/corridor/doors/klamkadodrzwi_painted.webp',
];

// Standard HTML Image assets (preloaded via new Image() in App.jsx)
export const IMAGE_ASSETS = [
    '/images/ink-splash.webp',
    '/images/map.svg',
    '/images/map_about_painted.svg',
    '/images/map_contact_painted.svg',
    '/images/map_gallery_painted.svg',
    '/images/map_studio_painted.svg',
    '/images/pin.svg',
    '/images/pin-slot.svg',
];

// Additional textures from App.jsx and avatar
export const UI_TEXTURES = [
    '/textures/corridor/avatar_chandan_corridor_body.svg',
    '/textures/corridor/avatar_chandan_corridor_hand.svg',
];

// ============================================
// ROOM TEXTURES - Preloaded for instant room entry
// ============================================

// Gallery Room textures (loaded via useTexture / drei)
// These are organized to handle conditional painted vs standard versions
export const GALLERY_TEXTURES_BASE = [
    '/textures/gallery/floor.svg',
    '/textures/gallery/railing.svg',
    '/textures/gallery/domki.svg',
    '/textures/gallery/miastotlo.svg',
    '/textures/gallery/bird_gray.svg',
    '/textures/gallery/klamerka.svg',
];

export const GALLERY_TEXTURES = [
    ...GALLERY_TEXTURES_BASE,
    ...galleryProjects.flatMap(project => [project.front, project.painted]),
    '/textures/gallery/tylkartki.svg',
    '/textures/gallery/tylkartki_painted.webp',
    '/textures/gallery/przyciskdotylukartki.svg',
    '/textures/gallery/przyciskdotylukartki_painted.webp',
];

// Contact Room textures (loaded via useTexture / drei)
export const CONTACT_TEXTURES = [
    '/textures/contact/faletopdown.svg',
    '/textures/contact/molo.svg',
    '/textures/contact/latarnia.svg',
    '/textures/contact/statek.webp',
    '/textures/contact/beczka.svg',
    '/textures/contact/beczka_painted.webp',
];

// About Room textures (loaded via useLoader(TextureLoader))
export const ABOUT_TEXTURES = [
    // Clouds
    '/textures/clouds/1131c3eb-dfae-423f-924b-ff39d8ccd6dc.svg',
    '/textures/clouds/254b8ec8-d6f7-4275-956f-7bab65b2ce2d.svg',
    '/textures/clouds/2cc88dd1-483c-466d-b07e-f8308c61ccbe.svg',
    '/textures/clouds/5606fcc0-3252-447d-a58a-7bcbac73229a.svg',
    '/textures/clouds/7882dc72-3d01-41fb-ac0e-d07b0184ebc1.svg',
    '/textures/clouds/9b2ca72f-7bd0-473b-ba6e-dd9e0eb79d35.svg',
    '/textures/clouds/c83293c6-d90c-4a32-8d9d-5ac9af7e2296.svg',
    '/textures/clouds/f6e358bc-d27c-41dd-95f4-6787a835c41e.svg',
];

// Studio Room textures (loaded via useLoader(TextureLoader))
export const STUDIO_TEXTURES = [
    // Monitor
    '/textures/studio/monitor_front.svg',
    '/textures/studio/monitor_front_painted.webp',
    '/textures/studio/monitor_back.svg',
    '/textures/studio/monitor_back_painted.webp',
    '/textures/studio/monitor_top.svg',
    '/textures/studio/monitor_top_painted.webp',
    '/textures/studio/monitor_bottom.svg',
    '/textures/studio/monitor_bottom_painted.webp',
    '/textures/studio/monitor_left.svg',
    '/textures/studio/monitor_left_painted.webp',
    '/textures/studio/monitor_right.svg',
    '/textures/studio/monitor_right_painted.webp',
    // TV
    '/textures/studio/tv_front.svg',
    '/textures/studio/tv_front_painted.webp',
    '/textures/studio/tv_back.svg',
    '/textures/studio/tv_back_painted.webp',
    '/textures/studio/tv_top.svg',
    '/textures/studio/tv_top_painted.webp',
    '/textures/studio/tv_bottom.svg',
    '/textures/studio/tv_bottom_painted.webp',
    '/textures/studio/tv_side.svg',
    '/textures/studio/tv_side_painted.webp',
    // Phone
    '/textures/studio/phone_front.svg',
    '/textures/studio/phone_front_painted.webp',
    '/textures/studio/phone_back.svg',
    '/textures/studio/phone_back_painted.webp',
    '/textures/studio/phone_side.svg',
    '/textures/studio/phone_side_painted.webp',
    '/textures/studio/chandan-portrait.svg',
];

// ============================================
// COMBINED EXPORTS
// ============================================

// Textures loaded via useTexture (drei) - entrance, corridor, UI, gallery, contact
export const PRELOAD_ALL = [
    ...ENTRANCE_TEXTURES,
    ...CORRIDOR_TEXTURES,
    ...UI_TEXTURES,
    ...GALLERY_TEXTURES,
    ...CONTACT_TEXTURES,
];


// Textures loaded via useLoader(TextureLoader) - about, studio
export const PRELOAD_LOADER = [
    ...ABOUT_TEXTURES,
    ...STUDIO_TEXTURES,
];

/**
 * Filters the preload list based on whether the device supports hover (desktop) 
 * or is a touch-only device (mobile/tablet).
 * @param {string[]} list The list of texture paths to filter
 * @param {boolean} usePainted Whether to prioritize _painted versions
 * @returns {string[]} The filtered list
 */
export const filterTexturesByDevice = (list, usePainted) => {
    // 1. Identify all paths that have a _painted version available
    const paintedVersions = new Set(list.filter(p => p.includes('_painted.webp')));
    
    // Also include the special css3logo case
    const hasCss3Painted = list.some(p => p.includes('css3logo_painted.webp'));
    
    return list.filter(path => {
        const isPainted = path.includes('_painted.webp') || path.endsWith('_painted.svg');
        const isCss3 = path.includes('css3logo_painted.webp');
        
        // Find the "standard" version for this path if it's a painted one
        let standardVersion = null;
        if (isPainted) {
            standardVersion = path.replace('_painted.webp', '.webp');
        } else if (isCss3) {
            standardVersion = path.replace('css3logo_painted.webp', 'csslogo.webp');
        } else {
            // Check if this standard path HAS a painted version in the list
            const pVersion = path.replace('.webp', '_painted.webp');
            const css3Version = path.replace('csslogo.webp', 'css3logo_painted.webp');
            if (list.includes(pVersion) || (path.includes('csslogo.webp') && hasCss3Painted)) {
                // Return true to keep the standard version! Both desktop and mobile need it.
                return true; 
            }
            // If it doesn't have a painted version, it's a static texture (always keep)
            return true;
        }

        // It's a painted version
        return usePainted;
    });
};
