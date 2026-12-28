// Only include room implementations that exist in this checkout.
const rooms = import.meta.glob('../rooms/{About/AboutRoom,Contact/ContactRoom}.jsx', {
    eager: true,
    import: 'default',
});

export const AboutRoom = rooms['../rooms/About/AboutRoom.jsx'];
export const ContactRoom = rooms['../rooms/Contact/ContactRoom.jsx'];
