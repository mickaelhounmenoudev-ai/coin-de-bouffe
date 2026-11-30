/* ==========================================================
   COIN DE BOUFFE - galerie.js
   Filtre des photos de la page Galerie
   ========================================================== */

const boutonsFiltre = document.querySelectorAll('[data-filtre]');
const photos = document.querySelectorAll('[data-categorie]');
const message = document.getElementById('resultat-filtre');

if (boutonsFiltre.length > 0 && photos.length > 0) {
  boutonsFiltre.forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      const filtre = bouton.dataset.filtre;
      let affichees = 0;

      // On affiche les photos de la rubrique choisie et on cache les autres
      photos.forEach(function (photo) {
        const visible = filtre === 'tout' || photo.dataset.categorie === filtre;
        photo.hidden = !visible;
        if (visible) {
          affichees++;
        }
      });

      // Le bouton choisi est marqué comme actif
      boutonsFiltre.forEach(function (autre) {
        autre.setAttribute('aria-pressed', String(autre === bouton));
      });

      // Message lu par les lecteurs d'écran
      if (message) {
        message.textContent = affichees + (affichees > 1 ? ' photos affichées' : ' photo affichée');
      }
    });
  });
}
