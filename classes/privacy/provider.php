<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Theme OBIN - déclaration de confidentialité (RGPD).
 *
 * Depuis la 1.5.0, le thème enregistre une seule donnée personnelle : la
 * préférence theme_obin_comfort, qui contient les réglages « Confort de
 * lecture » choisis par l'utilisateur (taille du texte, espacement, police,
 * contraste, animations). Elle est déclarée et exportable ici.
 *
 * @package    theme_obin
 * @copyright  2026 Citoyenneté et Inclusion Numérique (OBIN) <contact@obin-asso.fr>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace theme_obin\privacy;

use core_privacy\local\metadata\collection;
use core_privacy\local\request\writer;

/**
 * Privacy provider du thème OBIN : préférence « Confort de lecture ».
 */
class provider implements
        \core_privacy\local\metadata\provider,
        \core_privacy\local\request\user_preference_provider {

    /**
     * Décrit les données enregistrées par le thème.
     *
     * @param collection $collection
     * @return collection
     */
    public static function get_metadata(collection $collection): collection {
        $collection->add_user_preference('theme_obin_comfort', 'privacy:metadata:preference:comfort');
        return $collection;
    }

    /**
     * Exporte la préférence « Confort de lecture » de l'utilisateur.
     *
     * @param int $userid
     */
    public static function export_user_preferences(int $userid) {
        $value = get_user_preferences('theme_obin_comfort', null, $userid);
        if ($value !== null && $value !== '') {
            writer::export_user_preference('theme_obin', 'theme_obin_comfort', $value,
                get_string('privacy:metadata:preference:comfort', 'theme_obin'));
        }
    }
}
