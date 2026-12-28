import { useAchievements, ACHIEVEMENTS } from '../../context/AchievementsContext';

import '../../styles/AchievementPopup.scss';

export default function AchievementPopup() {
    const { activePopup } = useAchievements();
    const achievement = ACHIEVEMENTS[activePopup?.id];
    if (!achievement) return null;
    return (
        <div role="status" className="achievement-popup">
            {activePopup.status === 'completed' ? achievement.title : achievement.label}
        </div>
    );
}
