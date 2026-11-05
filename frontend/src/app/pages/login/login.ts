import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { messageErreur } from '../../core/services/api.util';
import { IconComponent } from '../../shared/components/icon';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, IconComponent],
  template: `
    <div class="login-wrapper">
      <!-- Panneau visuel : Identité, Cartographie & Cadastre -->
      <section class="visuel-section">
        <div class="visuel-filigrane-bg"></div>

        <header class="visuel-header">
          <div class="logo-cadastre">
            <div class="logo-icone-cadre">
              <app-icon nom="terrain" [taille]="26" />
            </div>
            <div class="logo-libelle">
              <span class="logo-titre">Terrains de Louga</span>
              <span class="logo-sous-titre">République du Sénégal • Commune de Louga</span>
            </div>
          </div>
        </header>

        <div class="visuel-corps">
          <div class="badge-institution">
            <span class="badge-point"></span>
Plateforme numérique de gestion des terrains – Cas de la commune de Louga   </div>

          <h1 class="accroche-titre">
            Gestion, suivi et sécurisation des parcelles communales.
          </h1>

          <p class="accroche-desc">
Centralisez les informations relatives aux terrains et aux propriétaires, assurez le suivi des opérations foncières et conservez l'historique des activités au sein de la commune de Louga.          </p>

          <!-- Illustration SVG Cadastre, Parcelles et Maillage Cartographique -->
          <div class="cadastre-illustration-wrap" aria-hidden="true">
            <svg class="cadastre-svg" viewBox="0 0 540 320" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Grille cartographique géodésique -->
              <defs>
                <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.07)" stroke-width="1"/>
                </pattern>
                <linearGradient id="poly-grad-1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35"/>
                  <stop offset="100%" stop-color="#1d4ed8" stop-opacity="0.1"/>
                </linearGradient>
                <linearGradient id="poly-grad-2" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.25"/>
                  <stop offset="100%" stop-color="#2563eb" stop-opacity="0.05"/>
                </linearGradient>
              </defs>

              <rect width="100%" height="100%" fill="url(#grid-pattern)" />

              <!-- Parcelles cadastrales délimitées -->
              <polygon points="50,40 180,25 210,130 70,150" fill="url(#poly-grad-1)" stroke="#60a5fa" stroke-width="1.8" stroke-dasharray="4 2" />
              <polygon points="180,25 340,30 380,140 210,130" fill="url(#poly-grad-2)" stroke="#93c5fd" stroke-width="1.5" />
              <polygon points="340,30 490,45 470,165 380,140" fill="url(#poly-grad-1)" stroke="#60a5fa" stroke-width="1.8" />
              <polygon points="70,150 210,130 230,280 90,265" fill="url(#poly-grad-2)" stroke="#93c5fd" stroke-width="1.5" />
              <polygon points="210,130 380,140 370,290 230,280" fill="url(#poly-grad-1)" stroke="#38bdf8" stroke-width="2" />
              <polygon points="380,140 470,165 480,280 370,290" fill="url(#poly-grad-2)" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3 3" />

              <!-- Lignes de triangulation et axes de bornage -->
              <line x1="210" y1="130" x2="490" y2="45" stroke="rgba(255,255,255,0.15)" stroke-width="1" />
              <line x1="180" y1="25" x2="230" y2="280" stroke="rgba(255,255,255,0.15)" stroke-width="1" />

              <!-- Bornes géodésiques et coordonnées -->
              <circle cx="210" cy="130" r="5" fill="#38bdf8" />
              <circle cx="210" cy="130" r="11" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.5" />
              <circle cx="380" cy="140" r="4.5" fill="#60a5fa" />
              <circle cx="180" cy="25" r="4" fill="#93c5fd" />
              <circle cx="230" cy="280" r="4.5" fill="#38bdf8" />
              <circle cx="370" cy="290" r="4" fill="#93c5fd" />

              <!-- Identifiants des lots fonciers -->
              <text x="110" y="95" fill="rgba(255,255,255,0.7)" font-size="11" font-weight="600" letter-spacing="1">LOT-104</text>
              <text x="260" y="85" fill="rgba(255,255,255,0.7)" font-size="11" font-weight="600" letter-spacing="1">LOT-105</text>
              <text x="405" y="105" fill="rgba(255,255,255,0.7)" font-size="11" font-weight="600" letter-spacing="1">LOT-106</text>
              <text x="135" y="215" fill="rgba(255,255,255,0.7)" font-size="11" font-weight="600" letter-spacing="1">PARCELLE 2B</text>
              <text x="270" y="215" fill="#ffffff" font-size="12" font-weight="700" letter-spacing="1">ZONE A-12</text>
              <text x="400" y="225" fill="rgba(255,255,255,0.7)" font-size="11" font-weight="600" letter-spacing="1">PARCELLE 3C</text>

              <!-- Coordonnées GPS Louga d'habillage -->
              <text x="50" y="305" fill="rgba(255,255,255,0.4)" font-size="10" font-family="monospace">COORD: 15°37'00"N 16°13'00"W</text>
            </svg>
          </div>

          <div class="piliers-grille">
            <div class="pilier-item">
              <div class="pilier-icone">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div class="pilier-texte">
                <strong>Sécurisation des informations foncières</strong>
                <span>Prévention des litiges et double-attributions</span>
              </div>
            </div>

            <div class="pilier-item">
              <div class="pilier-icone">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
              </div>
              <div class="pilier-texte">
                <strong>Cadastre numérisé</strong>
                <span>Enregistrement et suivi des parcelles</span>
              </div>
            </div>
          </div>
        </div>

        <footer class="visuel-footer">
          <span>Direction des Services Techniques et Fonciers de Louga</span>
        </footer>
      </section>

      <!-- Panneau Formulaire : Carte de connexion moderne -->
      <section class="carte-connexion-section">
        <div class="connexion-card">
          <div class="entete-formulaire">
            <div class="badge-connexion">Espace Réservé</div>
            <h2>Connexion</h2>
            <p class="sous-titre">Identifiez-vous pour accéder à l'espace des services communaux.</p>
          </div>

          @if (erreur()) {
            <div class="alerte alerte-erreur" role="alert">
              <svg class="alerte-icone" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
              </svg>
              <span>{{ erreur() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="soumettre()" novalidate class="form-contenu">
            <!-- Champ Email -->
            <div class="champ">
              <label for="email" class="obligatoire">Adresse email</label>
              <div class="champ-avec-icone" [class.est-invalide]="invalide('email')">
                <span class="icone-entree" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  autocomplete="username"
                  placeholder="prenom.nom@commune.sn"
                  [class.invalide]="invalide('email')"
                />
              </div>
              @if (invalide('email')) {
                <span class="erreur-champ">
                  {{ form.controls.email.hasError('required') ? "L'adresse email est obligatoire." : "L'adresse email n'est pas valide." }}
                </span>
              }
            </div>

            <!-- Champ Mot de passe avec toggle visibilité -->
            <div class="champ">
              <div class="label-ligne">
                <label for="mdp" class="obligatoire">Mot de passe</label>
              </div>
              <div class="champ-avec-icone" [class.est-invalide]="invalide('motDePasse')">
                <span class="icone-entree" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  id="mdp"
                  [type]="afficherMdp() ? 'text' : 'password'"
                  formControlName="motDePasse"
                  autocomplete="current-password"
                  placeholder="Votre mot de passe"
                  [class.invalide]="invalide('motDePasse')"
                />
                <button
                  type="button"
                  class="btn-visibilite"
                  (click)="afficherMdp.set(!afficherMdp())"
                  [attr.aria-label]="afficherMdp() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                >
                  @if (afficherMdp()) {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  } @else {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  }
                </button>
              </div>
              @if (invalide('motDePasse')) {
                <span class="erreur-champ">Le mot de passe est obligatoire.</span>
              }
            </div>

            <!-- Bouton de soumission -->
            <button type="submit" class="btn btn-primaire btn-connexion" [disabled]="chargement()">
              @if (chargement()) {
                <span class="spinner"></span> Connexion en cours…
              } @else {
                <span>Se connecter</span>
                <svg class="fleche-icone" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              }
            </button>
          </form>

          <div class="pied-securite">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            <span>Accès sécurisé et protocolé par certificat SSL</span>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
    }

    .login-wrapper {
      width: 100%;
      height: 100vh;
      height: 100dvh;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      background-color: var(--fond);
      overflow: hidden;
    }

    /* ==========================================================================
       SECTION GAUCHE : VISUEL, CADASTRE & CARTOGRAPHIE
       ========================================================================== */
    .visuel-section {
      position: relative;
      height: 100%;
      background: linear-gradient(135deg, var(--nuit) 0%, var(--nuit-clair) 50%, #17325c 100%);
      color: #ffffff;
      padding: clamp(24px, 3.5vh, 44px) clamp(28px, 4vw, 56px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      border-right: 1px solid rgba(255, 255, 255, 0.08);
      box-sizing: border-box;
    }

    .visuel-filigrane-bg {
      position: absolute;
      top: -120px;
      right: -100px;
      width: 520px;
      height: 520px;
      background: radial-gradient(circle, rgba(37, 99, 235, 0.28) 0%, rgba(20, 43, 74, 0) 70%);
      pointer-events: none;
    }

    .visuel-header {
      position: relative;
      z-index: 2;
      flex-shrink: 0;
    }

    .logo-cadastre {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .logo-icone-cadre {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primaire), var(--primaire-fonce));
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      box-shadow: 0 8px 20px rgba(37, 99, 235, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.2);
      flex-shrink: 0;
    }

    .logo-libelle {
      display: flex;
      flex-direction: column;
    }

    .logo-titre {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #ffffff;
      line-height: 1.2;
    }

    .logo-sous-titre {
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
      font-weight: 500;
      margin-top: 2px;
    }

    .visuel-corps {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      gap: clamp(10px, 1.8vh, 18px);
      margin: auto 0;
      min-height: 0;
    }

    .badge-institution {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(37, 99, 235, 0.22);
      border: 1px solid rgba(96, 165, 250, 0.3);
      color: #93c5fd;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      width: fit-content;
      backdrop-filter: blur(8px);
    }

    .badge-point {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #38bdf8;
      box-shadow: 0 0 8px #38bdf8;
    }

    .accroche-titre {
      font-size: clamp(22px, 2.3vw, 32px);
      line-height: 1.25;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.02em;
      margin: 0;
      max-width: 540px;
    }

    .accroche-desc {
      font-size: clamp(13px, 1.05vw, 14.5px);
      line-height: 1.5;
      color: #cbd5e1;
      max-width: 500px;
      margin: 0;
    }

    /* Cadre Illustration Cartographique */
    .cadastre-illustration-wrap {
      width: 100%;
      max-width: 500px;
      max-height: 28vh;
      border-radius: 14px;
      overflow: hidden;
      background: rgba(12, 25, 44, 0.7);
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 16px 32px rgba(0, 0, 0, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cadastre-svg {
      width: 100%;
      height: 100%;
      max-height: 28vh;
      display: block;
      object-fit: cover;
    }

    /* Grille des piliers */
    .piliers-grille {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      max-width: 500px;
    }

    .pilier-item {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 9px 12px;
      border-radius: 10px;
      backdrop-filter: blur(4px);
    }

    .pilier-icone {
      color: #60a5fa;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .pilier-texte {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .pilier-texte strong {
      font-size: 12px;
      color: #ffffff;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .pilier-texte span {
      font-size: 10.5px;
      color: #94a3b8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .visuel-footer {
      position: relative;
      z-index: 2;
      font-size: 11.5px;
      color: #64748b;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 14px;
      flex-shrink: 0;
    }

    /* ==========================================================================
       SECTION DROITE : CARTE DE CONNEXION ÉLÉGANTE
       ========================================================================== */
    .carte-connexion-section {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: clamp(16px, 3vh, 32px) clamp(20px, 3vw, 40px);
      background: var(--fond);
      overflow-y: auto;
      box-sizing: border-box;
      scrollbar-width: none;
    }

    .carte-connexion-section::-webkit-scrollbar {
      display: none;
    }

    .connexion-card {
      width: 100%;
      max-width: 420px;
      background: #ffffff;
      padding: clamp(26px, 3.8vh, 38px) clamp(22px, 2.8vw, 34px);
      border-radius: 18px;
      box-shadow: 0 10px 30px rgba(15, 30, 54, 0.07), 0 1px 3px rgba(15, 30, 54, 0.04);
      border: 1px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: clamp(14px, 2.2vh, 22px);
      box-sizing: border-box;
    }

    .badge-connexion {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--primaire);
      background: #eff6ff;
      padding: 3px 9px;
      border-radius: 5px;
      margin-bottom: 6px;
    }

    .entete-formulaire h2 {
      font-size: clamp(22px, 2vw, 25px);
      font-weight: 700;
      color: var(--nuit);
      letter-spacing: -0.01em;
      margin: 0;
    }

    .sous-titre {
      margin: 4px 0 0;
      color: var(--gris-texte);
      font-size: 13px;
      line-height: 1.45;
    }

    .form-contenu {
      display: flex;
      flex-direction: column;
      gap: clamp(12px, 1.8vh, 18px);
    }

    /* Champs de saisie */
    .champ {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .champ label {
      font-weight: 600;
      color: #1e293b;
      font-size: 12.5px;
    }

    .champ .obligatoire::after {
      content: ' *';
      color: var(--rouge);
    }

    .champ-avec-icone {
      position: relative;
      display: flex;
      align-items: center;
    }

    .champ-avec-icone .icone-entree {
      position: absolute;
      left: 13px;
      color: #94a3b8;
      display: flex;
      align-items: center;
      pointer-events: none;
      transition: color 0.18s ease;
    }

    .champ-avec-icone input {
      padding-left: 42px;
      padding-right: 40px;
      height: 44px;
      border-radius: 10px;
      font-size: 13.5px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      width: 100%;
      box-sizing: border-box;
    }

    .champ-avec-icone input:focus {
      border-color: var(--primaire);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
      outline: none;
    }

    .champ-avec-icone input:focus + .icone-entree,
    .champ-avec-icone:focus-within .icone-entree {
      color: var(--primaire);
    }

    .champ-avec-icone.est-invalide .icone-entree {
      color: var(--rouge);
    }

    .champ-avec-icone input.invalide {
      border-color: var(--rouge);
    }

    .erreur-champ {
      color: var(--rouge);
      font-size: 11.5px;
      font-weight: 500;
      margin-top: 1px;
    }

    .btn-visibilite {
      position: absolute;
      right: 8px;
      background: none;
      border: none;
      padding: 6px;
      color: #94a3b8;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      transition: color 0.15s ease, background-color 0.15s ease;
    }

    .btn-visibilite:hover {
      color: var(--nuit);
      background-color: #f1f5f9;
    }

    .label-ligne {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    /* Bouton principal de connexion */
    .btn-connexion {
      height: 46px;
      font-size: 14.5px;
      border-radius: 10px;
      gap: 10px;
      margin-top: 2px;
      box-shadow: 0 4px 14px rgba(37, 99, 235, 0.25);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      border: none;
      cursor: pointer;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      background: var(--primaire);
    }

    .btn-connexion:hover:not(:disabled) {
      transform: translateY(-1.5px);
      box-shadow: 0 6px 20px rgba(37, 99, 235, 0.35);
      background: var(--primaire-fonce);
    }

    .btn-connexion:active:not(:disabled) {
      transform: translateY(0);
    }

    .fleche-icone {
      transition: transform 0.2s ease;
    }

    .btn-connexion:hover:not(:disabled) .fleche-icone {
      transform: translateX(3px);
    }

    .alerte-erreur {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      line-height: 1.4;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 12.5px;
      background: var(--rouge-fond);
      color: #991b1b;
      border: 1px solid #fecaca;
    }

    .alerte-icone {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .pied-securite {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      font-size: 11.5px;
      color: var(--gris-texte);
      border-top: 1px solid #f1f5f9;
      padding-top: 14px;
      margin-top: -4px;
    }

    /* ==========================================================================
       RESPONSIVE ADAPTATION (TABLETTE ET MOBILE)
       ========================================================================== */
    @media (max-width: 1024px) {
      :host {
        height: auto;
        overflow-y: auto;
      }

      .login-wrapper {
        height: auto;
        min-height: 100vh;
        grid-template-columns: 1fr;
        overflow: visible;
      }

      .visuel-section {
        height: auto;
        padding: 40px 32px 36px;
        overflow: visible;
      }

      .accroche-titre {
        font-size: 26px;
      }

      .cadastre-illustration-wrap {
        display: none;
      }

      .piliers-grille {
        grid-template-columns: 1fr;
      }

      .carte-connexion-section {
        height: auto;
        padding: 32px 20px 48px;
        overflow: visible;
      }
    }

    @media (max-width: 480px) {
      .visuel-section {
        padding: 28px 18px;
      }

      .connexion-card {
        padding: 26px 18px;
        border-radius: 16px;
      }

      .entete-formulaire h2 {
        font-size: 21px;
      }
    }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);
  protected readonly afficherMdp = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  protected invalide(champ: 'email' | 'motDePasse'): boolean {
    const c = this.form.controls[champ];
    return c.invalid && (c.touched || c.dirty);
  }

  protected soumettre(): void {
    this.erreur.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.chargement.set(true);
    const { email, motDePasse } = this.form.getRawValue();
    this.auth.connexion(email.trim(), motDePasse).subscribe({
      next: () => {
        // On vide le champ mot de passe : il n'est jamais conservé.
        this.form.reset();
        this.router.navigate(['/tableau-de-bord']);
      },
      error: (err) => {
        this.chargement.set(false);
        this.erreur.set(messageErreur(err));
        this.form.controls.motDePasse.reset();
      },
    });
  }
}