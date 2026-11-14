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
 * Panneau « Confort de lecture » : applique en direct les choix de
 * l'utilisateur (classes obin-c-* sur <body>) et les enregistre dans sa
 * préférence theme_obin_comfort.
 *
 * @module     theme_obin/comfort
 * @copyright  2026 Citoyenneté et Inclusion Numérique (OBIN) <contact@obin-asso.fr>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['core/ajax', 'core/notification'], function(Ajax, Notification) {

    var TOKENS = ['size112', 'size125', 'spacing', 'luciole', 'contrast', 'nomotion'];
    var PREFERENCE = 'theme_obin_comfort';

    /**
     * Lit les choix cochés dans le panneau.
     *
     * @param {HTMLElement} panel
     * @return {string[]}
     */
    var readChoices = function(panel) {
        var tokens = [];
        var size = panel.querySelector('input[data-role="size"]:checked');
        if (size && size.value !== '100') {
            tokens.push('size' + size.value);
        }
        panel.querySelectorAll('input[data-token]').forEach(function(input) {
            if (input.checked) {
                tokens.push(input.dataset.token);
            }
        });
        return tokens;
    };

    /**
     * Applique les choix à la page en cours.
     *
     * @param {string[]} tokens
     */
    var applyChoices = function(tokens) {
        TOKENS.forEach(function(token) {
            document.body.classList.toggle('obin-c-' + token, tokens.indexOf(token) !== -1);
        });
    };

    /**
     * Enregistre les choix dans les préférences de l'utilisateur.
     *
     * @param {string[]} tokens
     * @return {Promise}
     */
    var saveChoices = function(tokens) {
        return Ajax.call([{
            methodname: 'core_user_update_user_preferences',
            args: {
                preferences: [{type: PREFERENCE, value: tokens.length ? tokens.join('-') : 'none'}]
            }
        }])[0];
    };

    return {
        /**
         * Initialise le panneau.
         *
         * @param {string} rootId Identifiant du conteneur du bouton et du panneau.
         */
        init: function(rootId) {
            var root = document.getElementById(rootId);
            if (!root) {
                return;
            }
            var toggle = root.querySelector('.obin-comfort-toggle');
            var panel = root.querySelector('.obin-comfort-panel');
            var status = root.querySelector('[data-region="status"]');

            var setOpen = function(open) {
                toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
                panel.hidden = !open;
                if (open) {
                    var first = panel.querySelector('input:checked') || panel.querySelector('input');
                    if (first) {
                        first.focus();
                    }
                }
            };

            var update = function() {
                var tokens = readChoices(panel);
                applyChoices(tokens);
                if (status) {
                    status.textContent = '';
                }
                saveChoices(tokens).then(function() {
                    if (status) {
                        status.textContent = status.dataset.saved;
                    }
                    return null;
                }).catch(Notification.exception);
            };

            toggle.addEventListener('click', function() {
                setOpen(panel.hidden);
            });
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape' && !panel.hidden) {
                    setOpen(false);
                    toggle.focus();
                }
            });
            document.addEventListener('click', function(e) {
                if (!panel.hidden && !root.contains(e.target)) {
                    setOpen(false);
                }
            });
            panel.addEventListener('change', update);
            var reset = panel.querySelector('[data-action="reset"]');
            if (reset) {
                reset.addEventListener('click', function() {
                    panel.querySelectorAll('input[data-token]').forEach(function(input) {
                        input.checked = false;
                    });
                    var normal = panel.querySelector('input[data-role="size"][value="100"]');
                    if (normal) {
                        normal.checked = true;
                    }
                    update();
                });
            }
        }
    };
});
