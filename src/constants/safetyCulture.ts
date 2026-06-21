import { SafetyFlash, SafetyToolTemplate, EnrichedSafetyTheme } from '../types';

const BASE_THEMES: EnrichedSafetyTheme[] = [
  {
    id: 'ET1',
    category: 'GÃ©otechnique',
    title: 'Purge et SoutÃ¨nement (Bolting/Scaling)',
    introduction: 'La chute de blocs est le risque majeur nÂ°1 en mine souterraine. La purge (Ã©caillage) et le soutÃ¨nement sont les deux piliers de la stabilitÃ© des galeries.',
    fullSensitisation: {
      risks: [
        'Ã‰boulement de dalles instables lors de la circulation.',
        'Blessures par projection lors de l\'utilisation des pinces Ã  purger.',
        'Effondrement de galerie par dÃ©faut de boulonnage (Split 1.7m).',
        'Chute de blocs isolÃ©s sur les engins ST2D/ST2G.'
      ],
      prevention: [
        'Purge systÃ©matique avec pinces et becs Ã  purger type 2.',
        'Boulonnage Split 1.7m obligatoire avec grillage si nÃ©cessaire.',
        'Interdiction de circuler sous terrain frais non soutenu.',
        'ContrÃ´le visuel permanent du toit et des parements.'
      ],
      kpis: [
        { label: 'Split 1.7m conformes', value: '100%' },
        { label: 'Zones grillagÃ©es', value: '+45%' },
        { label: 'Accidents blocs', value: '0' }
      ],
      speech: `SÃ‰CURITÃ‰ D'AVANT-GARDE HYDROMINES - PURGE ET SOUTÃˆNEMENT (BOLTING/SCALING)

1. ESPRIT DE SÃ‰CURITÃ‰ & DÃ‰FINITION (R-ROU7 D S-SEKURITÃ‰)
La purge (ou Ã©caillage) est l'action d'abattre manuellement ou mÃ©caniquement les blocs de roche instables du toit ou des parements d'une galerie souterraine. Le soutÃ¨nement consistant Ã  ancrer ces structures (par exemple, Ã  l'aide de boulons Split Set de 1.7m ou de grillage d'acier) forme le socle physique de la sÃ©curitÃ© de nos galeries. Chez HYDROMINES, la culture "ZÃ©ro Accident" n'est pas une statistique sur un papier, c'est l'essence mÃªme de notre fiertÃ© professionnelle. Chaque mineur qui descend au fond doit avoir la certitude absolue de remonter sain et sauf auprÃ¨s de sa famille. Notre leitmotiv, "R-ROU7 D S-SEKURITÃ‰", exige une discipline de fer et un respect total des rÃ¨gles de l'art du soutÃ¨nement gÃ©otechnique.

2. LE DANGER & RISQUES DE GLISSEMENT (L-KHATAR)
Le danger majeur en mine souterraine est l'effondrement ou la chute spontanÃ©e de blocs rocheux lourds ("ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±") ou de plaques instables ("dalles") suspendues au toit. Cela peut Ã©craser un homme en quelques fractions de seconde ou dÃ©truire les cabines de nos engins de chargement ST2D/ST2G. Le bruit sourd d'une fissure ou la dÃ©formation lente du terrain frais annonce des transferts de contraintes massifs qui, s'ils ne sont pas sÃ©curisÃ©s, provoquent des drames mortels au fond.

3. LES CAUSES PRINCIPALES
Ces chutes dramatiques proviennent principalement :
- De la dÃ©compression naturelle de la roche suite aux tirs de mine Ã  l'explosif qui Ã©branlent les massifs adjacents.
- De l'absence ou du retard d'arrosage et de purge immÃ©diate aprÃ¨s le tir.
- De l'altÃ©ration par l'eau souterraine d'infiltration qui lubrifie les joints de faille ou les discontinuitÃ©s lithologiques.
- Du non-respect de la densitÃ© ou de la longueur obligatoire des boulons d'ancrage (comme le non-respect du diamÃ¨tre de forage pour les Splits de 1.7m).

4. PRÃ‰VENTION & COMMENT PRÃ‰VENIR (L-WI7TAYA)
Pour contrer cette fatalitÃ©, la rÃ¨gle d'or est stricte : AUCUNE CIRCULATION NI TRAVAIL SOUS TERRAIN FRAIS NON SOUTENU. Avant de dÃ©buter, rÃ©alisez un examen visuel complet du toit et des parements. Utilisez obligatoirement la pince Ã  purger (bec type 2) d'une longueur adaptÃ©e pour vous tenir en retrait, toujours sous une zone dÃ©jÃ  boulonnÃ©e ou grillagÃ©e sÃ©curisÃ©e. Purgez impÃ©rativement de l'arriÃ¨re (zone sÃ»re) vers l'avant (zone vierge neutre). RÃ©alisez un boulonnage de qualitÃ© supÃ©rieure et systÃ©matique.

5. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) & CONCLUSION
Si un bruit d'Ã©boulement ou de craquement rocheux retentit, ou si vous observez des cailloux fraÃ®chement tombÃ©s au sol, EVACUEZ IMMÃ‰DIATEMENT la zone. Barrez l'accÃ¨s en installant la rubalise rouge "DANGER", alertez le chef de poste et l'Ã©quipe HSE. Ne retournez jamais sur le site sans une contre-expertise technique dÃ©taillÃ©e. Ne mettez jamais votre vie en jeu pour la productivitÃ©. La vie humaine prime sur les tonnes de minerai.`,
      speechDarija: `Ù…Ø¯Ø±Ø³Ø© Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„ØªØ·Ù‡ÙŠØ± ÙˆØ§Ù„ØªØ«Ø¨ÙŠØª (Ø§Ù„Ø¨ÙŠØ±Ø¬ ÙˆØ§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬)

1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© ÙˆØªØ¹Ø±ÙŠÙ (R-ROU7 D S-SEKURITÃ‰)
Ø§Ù„ØªØ·Ù‡ÙŠØ± (Ø§Ù„Ø¨ÙŠØ±Ø¬) Ù‡Ùˆ Ø¹Ù…Ù„ÙŠØ© Ø¥Ø³Ù‚Ø§Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆØ§Ù„ÙƒØªÙ„ Ø§Ù„ØµØ®Ø±ÙŠØ© ØºÙŠØ± Ø§Ù„Ù…Ø³ØªÙ‚Ø±Ø© Ù…Ù† Ø³Ù‚Ù ÙˆØ¬Ø¯Ø±Ø§Ù† Ø§Ù„ØºØ§Ù„ÙŠØ±ÙŠØŒ Ø³ÙˆØ§Ø¡ Ø¨Ø§Ù„ÙŠØ¯ Ø£Ùˆ Ø¨Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø§Øª. ÙˆØ§Ù„ØªØ«Ø¨ÙŠØª (Ø§Ù„Ø³ÙˆØªÙˆÙ†Ø§Ù…Ùˆ) Ø¨Ø§Ø³ØªØ¹Ù…Ø§Ù„ Ù…Ø³Ø§Ù…ÙŠØ± Ø§Ù„Ø¬Ø± (Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬ Ø³Ø¨Ù„ÙŠØª 1.7 Ù…ØªØ±) ÙˆØ§Ù„Ø´Ø¨Ùƒ Ø§Ù„Ø­Ø¯ÙŠØ¯ÙŠ Ù‡Ùˆ Ø§Ù„Ø£Ø³Ø§Ø³ Ø§Ù„Ù…ØªÙŠÙ† Ù„Ø­Ù…Ø§ÙŠØ© Ø§Ù„Ø£Ù†ÙØ§Ù‚. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø«Ù‚Ø§ÙØ© "Ø²ÙŠØ±Ùˆ Ø£ÙƒØ³ÙŠØ¯ÙˆÙ†" Ù…Ø§Ø´ÙŠ Ù…Ø¬Ø±Ø¯ Ù‡Ø¶Ø±Ø©ØŒ Ø¨Ù„ Ù‡ÙŠ Ø§Ù„ÙØ®Ø± ÙˆØ§Ù„Ø§Ù„ØªØ²Ø§Ù… Ø¯ÙŠØ§Ù„Ù†Ø§ ÙƒØ§Ù…Ù„ÙŠÙ†. ÙƒÙ„ Ø¹Ø§Ù…Ù„ Ù…Ù†Ø¬Ù…ÙŠ Ù‡Ø§Ø¨Ø· Ù„Ù„ØºØ§Ù„ÙŠØ±ÙŠ Ø®Ø§ØµÙˆ ÙŠØ±Ø¬Ø¹ Ù„Ø¯Ø§Ø±Ùˆ Ø³Ø§Ù„Ù… ØºØ§Ù†Ù… Ù„ÙˆÙ„Ø§Ø¯Ùˆ ÙˆØ¹Ø§Ø¦Ù„ØªÙˆ. Ø´Ø¹Ø§Ø±Ù†Ø§ "Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©" ÙƒÙŠÙØ±Ø¶ Ù†Ø¸Ø§Ù… Ù‚Ø§ØµØ­ ÙˆØ§Ø­ØªØ±Ø§Ù… ÙƒØ§Ù…Ù„ Ù„Ù‚ÙˆØ§Ø¹Ø¯ Ø§Ù„Ø¬ÙŠÙˆØªÙ‚Ù†ÙŠØ© Ø§Ù„Ù…Ø¹ÙˆÙ„ Ø¹Ù„ÙŠÙ‡Ø§ Ø¹Ø§Ù„Ù…ÙŠØ§Ù‹.

2. Ø§Ù„Ø®Ø·Ø± ÙˆØ§Ù„Ù…Ø®Ø§Ø·Ø± Ø§Ù„ÙƒØ¨Ø±Ù‰ (L-KHATAR)
Ø§Ù„Ø®Ø·Ø± Ø§Ù„Ø£ÙƒØ¨Ø± ØªØ­Øª Ø§Ù„Ø£Ø±Ø¶ Ù‡Ùˆ ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆØ§Ù„ÙƒØªÙ„ Ø§Ù„ØµØ®Ø±ÙŠØ© Ø§Ù„Ø«Ù‚ÙŠÙ„Ø© ÙØ¬Ø£Ø© Ù…Ù† Ø§Ù„Ø³Ù‚Ù. Ù‡Ø§Ø¯ Ø§Ù„Ø¨Ù„ÙˆÙƒØ§Øª ÙŠÙ‚Ø¯Ø±ÙˆØ§ ÙŠØ³Ø­Ù‚ÙˆØ§ Ø¥Ù†Ø³Ø§Ù† ÙÙ€ Ø¬Ø²Ø¡ Ù…Ù† Ø§Ù„Ø«Ø§Ù†ÙŠØ© ÙˆÙ„Ø§ ÙŠÙ‡Ø±Ø³ÙˆØ§ Ù‚Ø§Ø¹Ø§Øª Ø§Ù„ØªØ­ÙƒÙ… Ø¯ÙŠØ§Ù„ Ø¢Ù„ÙŠØ§Øª Ø§Ù„Ø´Ø­Ù† ST2D Ùˆ ST2G. Ø£ÙŠ ØªØ´Ù‚Ù‚ ÙˆÙ„Ø§ ØªØ®Ø³Ø§Ù ÙÙ€ Ø§Ù„ØµØ®Ø±Ø© ÙƒÙŠØ¹Ù†ÙŠ ÙƒØ§ÙŠÙ† Ø¶ØºØ· Ù‡Ø§Ø¦Ù„ØŒ ÙˆØ¥ÙŠÙ„Ø§ Ù…Ø§ ØªØ¬Ø±Ù‘Ø§Ø´ Ø§Ù„Ø³ÙˆØªÙˆÙ†Ø§Ù…Ùˆ ÙÙ€ Ø§Ù„ÙˆÙ‚ØªØŒ Ø§Ù„ÙƒØ§Ø±Ø«Ø© ÙƒØªÙƒÙˆÙ† Ù…Ø­Ù‚Ù‚Ø© ÙˆÙ…Ù…ÙŠØªØ©.

3. Ø§Ù„Ø£Ø³Ø¨Ø§Ø¨ Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ© Ù„ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±
Ù‡Ø§Ø¯ Ø§Ù„Ø­ÙˆØ§Ø¯Ø« ÙƒØªØ¬ÙŠ Ø¨Ø§Ù„Ø®ØµÙˆØµ Ù…Ù†:
- Ù‡Ø²Ø© Ø£Ø±Ø¶ÙŠØ© Ù†Ø§ØªØ¬Ø© Ø¹Ù† Ø¨Ø§Ø±ÙˆØ¯ ÙˆØªÙØ¬ÙŠØ± Ø§Ù„ØªÙŠØ± Ù„ÙŠ ÙƒÙŠØ²Ø¹Ø²Ø¹ Ø§Ù„ØµØ®Ø±Ø© Ø§Ù„Ù…Ø­ÙŠØ·Ø©.
- ØªÙ‡Ø§ÙˆÙ† Ø£Ùˆ ØªØ£Ø®Ø± ÙÙ€ Ø§Ù„Ø±Ø´ Ø¨Ø§Ù„Ù…Ø§Ø¡ ÙˆØ§Ù„Ø¨ÙŠØ±Ø¬ Ù…Ø¨Ø§Ø´Ø±Ø© Ø¨Ø¹Ø¯ Ø§Ù„ØªÙŠØ±.
- ØªØ³Ø±Ø¨ Ù…ÙŠØ§Ù‡ Ø§Ù„Ø¹ÙŠÙˆÙ† Ø§Ù„Ø¬ÙˆÙÙŠØ© Ù„ÙŠ ÙƒØªØ±Ø·Ø¨ Ø§Ù„ÙÙˆØ§Ù„Ù‚ ÙˆÙƒØ§ØªØ²Ù„Ù‚ Ø§Ù„Ø·Ø¨Ù‚Ø§Øª Ø§Ù„ØµØ®Ø±ÙŠØ©.
- Ø¹Ø¯Ù… Ø§Ø­ØªØ±Ø§Ù… Ø§Ù„Ø¹Ø¨Ø§Ø± Ø§Ù„Ù…Ù†ØµÙˆØµ Ø¹Ù„ÙŠÙ‡ ÙÙ€ ÙƒØ«Ø§ÙØ© Ø§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Øª Ø£Ùˆ Ø·ÙˆÙ„Ù‡Ø§ (Ø¨Ø­Ø§Ù„ Ø§Ù„Ø²ÙŠØ§Ø¯Ø© ÙÙ€ Ù‚Ø·Ø± Ø§Ù„ØªÙ‚Ø¨ Ø¨Ø§Ù„Ù†Ø³Ø¨Ø© Ù„Ø³Ø¨Ù„ÙŠØª 1.7 Ù…ØªØ±).

4. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© ÙˆØ·Ø±ÙŠÙ‚Ø© Ø§Ù„Ù…Ø­Ø§Ø±Ø¨Ø© (L-WI7TAYA)
Ø¨Ø§Ø´ Ù†Ø­Ù…ÙŠÙˆ Ø±ÙŠÙˆØ³Ù†Ø§ØŒ ÙƒØ§ÙŠÙ† Ù‚Ø§Ù†ÙˆÙ† Ø°Ù‡Ø¨ÙŠ ÙˆØ§Ø­Ø¯: Ù…Ù…Ù†ÙˆØ¹ Ø¯ÙˆØ² ÙˆÙ„Ø§ ØªØ®Ø¯Ù… ØªØ­Øª Ø¨Ù„Ø§ØµØ© Ù…Ø§ÙÙŠÙ‡Ø§Ø´ Ø§Ù„Ø³ÙˆØªÙˆÙ†Ø§Ù…Ùˆ. Ù‚Ø¨Ù„ Ù…Ø§ ØªØ¨Ø¯Ø§ Ø®Ø¯Ù…ØªÙƒØŒ ØªØ´ÙŠÙƒÙŠ Ø¨Ø§Ù„Ø¹ÙŠÙ† Ø³Ù‚Ù ÙˆØ¬ÙˆØ§Ù†Ø¨ Ø§Ù„ØºØ§Ù„ÙŠØ±ÙŠ ÙƒØ§Ù…Ù„ÙŠÙ†. Ø¶Ø±ÙˆØ±ÙŠ ØªØ®Ø¯Ù… Ø¨Ù€ Ù¾Ø§Ù†Ø³ Ø§Ù„Ø¨ÙŠØ±Ø¬ Ø§Ù„Ø·ÙˆÙŠÙ„Ø© (Ù†ÙˆØ¹ 2) Ø¨Ø§Ø´ ØªØ¨Ù‚Ù‰ Ø¨Ø¹ÙŠØ¯ ÙÙ€ Ø¨Ù„Ø§ØµØ© Ø¢Ù…Ù†Ø© ÙˆÙ…Ø¨ÙˆÙ„ÙˆÙ†ÙŠØ§. Ø¯ÙŠÙ…Ø§ Ø¨ÙŠØ±Ø¬ÙŠ Ù…Ù† Ø§Ù„Ø¨Ù„Ø§ØµØ© Ø§Ù„Ø¢Ù…Ù†Ø© (Ø§Ù„Ù„ÙˆØ±) Ù„Ø¹Ù†Ø¯ Ø§Ù„Ø¨Ù„Ø§ØµØ© Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø© (Ø§Ù„Ù‚Ø¯Ø§Ù…).

5. ÙÙŠ Ø­Ø§Ù„Ø© Ø§Ù„Ø®Ø·Ø± ÙˆØ§Ù„Ø®Ø§ØªÙ…Ø© (ILA KAN L-KHATAR)
Ø¥ÙŠÙ„Ø§ Ø³Ù…Ø¹ØªÙŠ Ø§Ù„ØµØ®Ø±Ø© ÙƒØªØªÙƒÙ„Ù… (ØµÙˆØª ØªØ´Ù‚Ù‚) ÙˆÙ„Ø§ Ø´ÙØªÙŠ Ø£Ø­Ø¬Ø§Ø± ØµØºÙŠØ±Ø© Ø·Ø§ÙŠØ­Ø© ÙÙ€ Ø§Ù„Ø£Ø±Ø¶ØŒ Ø®ÙˆÙŠ Ø§Ù„Ø¨Ù„Ø§ØµØ© ÙÙ€ Ø«Ø§Ù†ÙŠØ©! Ø³Ø¯ Ø§Ù„ÙƒØ±ÙˆØ§Ø²Ù…Ùˆ Ø¨Ù€ Ø§Ù„Ø³Ù„Ùƒ Ø§Ù„Ø£Ø­Ù…Ø± Ø¯ Ø§Ù„Ø®Ø·Ø±ØŒ ÙˆØ¹ÙŠØ· Ø¯ØºÙŠØ§ Ù„Ù€ Ø´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª ÙˆØ§Ù„Ù…Ø³Ø¤ÙˆÙ„ HSE. Ù…Ø§ ØªØ±Ø¬Ø¹Ø´ ØªÙ…Ø§ Ø­ØªÙ‰ ÙŠØ¬ÙŠ Ø®Ø¨ÙŠØ± Ø§Ù„Ø¬ÙŠÙˆØªÙ‚Ù†ÙŠØ© ÙˆÙŠØµØ§Ø¯Ù‚ Ø¹Ù„Ù‰ Ø³Ù„Ø§Ù…Ø© Ø§Ù„Ù…ÙƒØ§Ù†. Ø§Ù„Ø±ÙˆØ­ Ø¯ÙŠØ§Ù„Ùƒ Ø£ØºÙ„Ù‰ Ù…Ù† Ø£ÙŠ Ø·ÙˆÙ† Ø¯ Ø§Ù„Ù†Ø­Ø§Ø³ ÙˆÙ„Ø§ Ø§Ù„Ø±ØµØ§Øµ. Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† ØªØ¬Ù…Ø¹Ù†Ø§ ÙˆØ³Ù„Ø§Ù…ØªÙƒÙ… Ù‡ÙŠ ÙƒÙ†Ø²Ù†Ø§.`
    },
    summary: 'La maÃ®trise de la stabilitÃ© des terrains est la prioritÃ© absolue. Aucun travailleur ne doit se trouver sous un terrain non soutenu.',
    technology: [
      'Foreuses robotisÃ©es avec guidage laser.',
      'Sondage par radar de sol (GPR).',
      'Logiciels de modÃ©lisation 3D (Datamine/Surpac).'
    ],
    laws: [
      'RÃ¨glement de Police des Mines (Dahir 1960).',
      'Normes NM 06.1.100 sur le soutÃ¨nement.',
      'ArrÃªtÃ©s ministÃ©riels sur la sÃ©curitÃ© souterraine.'
    ],
    criticalRisks: [
      { title: 'Ã‰boulement massif', description: 'Rupture structurelle du terrain.' },
      { title: 'Chute de bloc isolÃ©', description: 'DÃ©tachement de dalles instables.' },
      { title: 'Projection lors de la purge', description: 'Blessure par le bloc purgÃ©.' }
    ],
    goldenRules: [
      'Ne jamais travailler sous un terrain non soutenu.',
      'Purger du terrain sain vers le terrain vierge.',
      'Utiliser une barre Ã  mine de longueur adaptÃ©e.'
    ],
    didYouKnow: 'Le RÃ¨glement de Police des Mines (Maroc) impose un contrÃ´le quotidien de l\'Ã©tat du toit par le chef de poste avant toute reprise de travail.',
    legalBaseIds: ['L1', 'L2'],
    quiz: [
      { question: 'Quel outil utilise-t-on pour la purge chez HYDROMINES ?', options: ['Purger mÃ©canique', 'Pinces Ã  purger et becs type 2', 'Un marteau piqueur'], correctAnswer: 1 },
      { question: 'OÃ¹ doit se placer le purgeur par rapport au bloc instable ?', options: ['Directement dessous', 'En retrait sous terrain soutenu', 'Sur le cÃ´tÃ©'], correctAnswer: 1 },
      { question: 'Quel type de boulon est standard chez nous ?', options: ['Boulon Ã  bois', 'Split 1.7m', 'Barre de fer'], correctAnswer: 1 },
      { question: 'Quel est le risque nÂ°1 en mine souterraine ?', options: ['Incendie', 'Chute de blocs', 'Inondation'], correctAnswer: 1 },
      { question: 'La purge manuelle se fait de quoi vers quoi ?', options: ['Bas vers haut', 'Terrain soutenu vers terrain vierge', 'Vierge vers soutenu'], correctAnswer: 1 },
      { question: 'Que signifie "bolting" ?', options: ['Forage', 'Boulonnage', 'Arrosage'], correctAnswer: 1 },
      { question: 'Peut-on circuler sous terrain frais (non soutenu) ?', options: ['Oui avec casque', 'Non, jamais', 'Seulement en LHD'], correctAnswer: 1 },
      { question: 'Un bolt de 2.4m doit Ãªtre ancrÃ© sur quelle longueur ?', options: ['0.5m', 'TotalitÃ© (selon type)', '1m'], correctAnswer: 1 },
      { question: 'La purge mÃ©canique est plus sÃ»re car...', options: ['Elle va plus vite', 'Elle Ã©loigne l\'opÃ©rateur du risque', 'Elle coÃ»te moins cher'], correctAnswer: 1 },
      { question: 'Qui vÃ©rifie le toit avant l\'entrÃ©e de l\'Ã©quipe ?', options: ['L\'Ã©lectricien', 'Le chef de poste', 'Le gÃ©ologue seul'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET2',
    category: 'Substances Explosives',
    title: 'Manipulation et Tir de Mine',
    introduction: 'L\'utilisation des explosifs est une opÃ©ration critique. Un seul manquement peut entraÃ®ner des consÃ©quences catastrophiques.',
    fullSensitisation: {
      risks: [
        'DÃ©tonation prÃ©maturÃ©e au front lors du chargement.',
        'Projection de roches (fly-rocks) dans les galeries adjacentes.',
        'RatÃ©s de tir (Misfires) dangereux lors de la reprise par le ST7.',
        'Intoxication grave par les fumÃ©es de tir (gaz nitreux).'
      ],
      prevention: [
        'Respect strict du schÃ©ma de tir (Bouchon brÃ»lÃ© ou 5 trous central).',
        'Bouclage hermÃ©tique des accÃ¨s avant le tir.',
        'Attente de 30 minutes minimum pour la purge des gaz.',
        'Comptage des dÃ©tonations et inspection des ratÃ©s.'
      ],
      kpis: [
        { label: 'ConformitÃ© Bouchon', value: '100%' },
        { label: 'Temps de purge respectÃ©', value: '100%' },
        { label: 'RatÃ©s signalÃ©s', value: '<1%' }
      ],
      speech: `SÃ‰CURITÃ‰ D'AVANT-GARDE HYDROMINES - MANIPULATION ET TIR DE MINE

1. ESPRIT DE SÃ‰CURITÃ‰ & DÃ‰FINITION (R-ROU7 D S-SEKURITÃ‰)
Le tir de mine est l'opÃ©ration d'abattage Ã  l'explosif consistant Ã  forer un schÃ©ma de trous spÃ©cifiques, Ã  y charger des substances explosives (comme l'ANFO ou les Ã©mulsions) accompagnÃ©es de dÃ©tonateurs, puis Ã  provoquer leur dÃ©tonation contrÃ´lÃ©e. Chez HYDROMINES, la puissance phÃ©nomÃ©nale des explosifs nous impose une humilitÃ© absolue et une discipline chirurgicale. Le boutefeu professionnel est un expert d'Ã©lite : chaque geste est minutÃ©, chaque raccordement est vÃ©rifiÃ©. La culture "ZÃ©ro Accident" exige une conformitÃ© absolue aux protocoles ministÃ©riels pour garantir que le dynamitage ne blesse jamais personne au fond ni en surface.

2. LE DANGER & RISQUES DE GLISSEMENT (L-KHATAR)
Le danger des explosifs est fulgurant : mort instantanÃ©e par onde de choc, projection de roches Ã  grande vitesse (fly-rocks) Ã  travers les galeries adjacentes, ratÃ© de tir ou charge non explosÃ©e ("misfire") masquÃ©e dans le front de taille qui risque d'exploser au contact du godet d'un ST7, ou encore l'empoisonnement mortel par les gaz post-tir toxiques (Monoxyde de Carbone CO et vapeurs nitreuses rousses NO2) qui envahissent l'atmosphÃ¨re non ventilÃ©e.

3. LES CAUSES PRINCIPALES
Les accidents d'explosifs dÃ©coulent principalement :
- De l'absence ou de l'insuffisance du bouclage physique et de la garde du pÃ©rimÃ¨tre de tir par des sentinelles formÃ©es.
- De l'utilisation de tÃ©lÃ©phones cellulaires ou d'appareils radio Ã©mettant des ondes Ã©lectromagnÃ©tiques Ã  proximitÃ© immÃ©diate des dÃ©tonateurs Ã©lectriques.
- Du non-respect de le temps d'attente minimal de 30 minutes aprÃ¨s le tir avant de revenir inspecter le front.
- De la manipulation imprudente des ratÃ©s de tir sans protocole de neutralisation spÃ©cialisÃ©.

4. PRÃ‰VENTION & COMMENT PRÃ‰VENIR (L-WI7TAYA)
Pour assurer un tir parfait et sÃ©curisÃ©, suivez impÃ©rativement ces Ã©tapes :
- Ã‰tablissez un schÃ©ma de tir strict adaptÃ© au type de roche.
- Ã‰loignez tout Ã©quipement Ã©lectronique ou source de flamme Ã  plus de 10 mÃ¨tres du chargement.
- RÃ©alisez un bouclage physique de toutes les galeries d'accÃ¨s avec des chaÃ®nes de signalisation et des sentinelles physiques rÃ©parties stratÃ©giquement.
- DÃ©clenchez toujours le tir depuis la station d'allumage centrale de surface ou d'un abri de tir certifiÃ© et blindÃ©.

5. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) & CONCLUSION
Si un ratÃ© de tir (trou non explosÃ©) est dÃ©tectÃ© lors du marinage, ARRÃŠTEZ IMMÃ‰DIATEMENT les travaux de l'engin ST7. Ã‰vacuez tout le personnel du front, matÃ©rialisez l'interdiction d'accÃ¨s et informez immÃ©diatement le boutefeu en chef ou le superviseur HSE. Ne tentez jamais d'extraire vous-mÃªme un explosif d'un trou de mine. Le droit d'alerte et de retrait est un devoir sacrÃ© chez HYDROMINES. ProtÃ©gez votre vie, respectez le protocole.`,
      speechDarija: `Ù…Ø¯Ø±Ø³Ø© Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ ÙˆØ¹Ù…Ù„ÙŠØ§Øª Ø§Ù„ØªÙØ¬ÙŠØ± (Ø§Ù„ØªÙŠØ± Ø¯ Ù„Ù€ Ù…ÙŠÙ†Ø©)

1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© ÙˆØªØ¹Ø±ÙŠÙ (R-ROU7 D S-SEKURITÃ‰)
Ø§Ù„ØªÙŠØ± Ù‡Ùˆ Ø¹Ù…Ù„ÙŠØ© ØªÙƒØ³ÙŠØ± Ø§Ù„ØµØ®ÙˆØ± Ø¨Ø§Ø³ØªØ¹Ù…Ø§Ù„ Ø§Ù„Ù…ØªÙØ¬Ø±Ø§Øª Ø¨Ø­Ø§Ù„ Ù„Ø§Ù†ÙÙˆ (ANFO) ÙˆØ§Ù„Ø¯ÙŠØªÙˆÙ†Ø§ØªÙˆØ±Ø§Øª ÙÙ€ Ø­ÙØ± Ù…ÙØ±ØºØ© Ø¨Ù†Ø¸Ø§Ù… Ù‡Ù†Ø¯Ø³ÙŠ Ø¯Ù‚ÙŠÙ‚. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ù‚ÙˆØ© Ø§Ù„ÙƒØ¨ÙŠØ±Ø© Ø¯ÙŠØ§Ù„ Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ ÙƒØªÙØ±Ø¶ Ø¹Ù„ÙŠÙ†Ø§ Ø§Ù„Ø§Ø­ØªØ±Ø§Ù… Ø§Ù„ØªØ§Ù… ÙˆØ§Ù„Ø¯Ù‚Ø© Ø§Ù„ØªØ§Ù…Ø© ÙÙ€ Ø§Ù„Ø¹Ù…Ù„. Ø§Ù„Ø¨ÙˆØªÙÙˆ (Ø§Ù„Ø¨ÙˆÙ…Ø¨ÙŠØ±) Ù‡Ùˆ Ø§Ù„Ù†Ø®Ø¨Ø© ÙÙ€ Ø§Ù„Ù…Ù†Ø¬Ù… Ø§Ù„Ø¹Ø±ÙˆÙ‚ Ø¯ÙŠØ§Ù„Ùˆ ÙƒØªØ­Ø³Ø¨ Ø¨Ø§Ù„Ø«ÙˆØ§Ù†ÙŠ ÙˆÙƒÙˆÙ„Ø§ Ø¨Ø±ÙˆÙ†Ø´Ù…Ùˆ ØªØ¯Ø§Ø± Ø¨Ø¹Ù†Ø§ÙŠØ©. Ø«Ù‚Ø§ÙØ© "Ø²ÙŠØ±Ùˆ Ø£ÙƒØ³ÙŠØ¯ÙˆÙ†" ÙƒØªÙØ±Ø¶ Ø§Ù„ØªØ·Ø¨ÙŠÙ‚ Ø§Ù„ØµØ§Ø±Ù… Ù„Ù‚Ø±Ø§Ø±Ø§Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© ÙˆØ§Ù„ØµÙ†Ø§Ø¹Ø© Ù„Ù€ Ø¨Ø±ÙˆØŒ Ø¨Ø§Ø´ Ø§Ù„ØªÙŠØ± ÙŠØ¯ÙˆØ² Ø¨Ù„Ø§ Ø®Ø·Ø± Ø¹Ù„Ù‰ Ø­ØªÙ‰ Ø´ÙŠ Ø­Ø¯ Ù„Ø§ ØªØ­Øª Ø§Ù„Ø£Ø±Ø¶ ÙˆÙ„Ø§ ÙÙ€ Ø§Ù„Ø³ÙˆØ±ÙØ§Ø³.

2. Ø§Ù„Ø®Ø·Ø± ÙˆØ§Ù„Ù…Ø®Ø§Ø·Ø± Ø§Ù„ÙƒØ¨Ø±Ù‰ (L-KHATAR)
Ø§Ù„Ø®Ø·Ø± Ø¯ÙŠØ§Ù„ Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ ØµØ¹ÙŠØ¨ Ø¨Ø²Ø§Ù: Ø§Ù„Ù…ÙˆØª ÙÙ€ Ø§Ù„Ø¨Ù„Ø§ØµØ© Ø¨Ø³Ø¨Ø¨ Ù‚ÙˆØ© Ø§Ù„Ø¥Ù†ÙØ¬Ø§Ø±ØŒ ØªØ·Ø§ÙŠØ± Ø´Ø¸Ø§ÙŠØ§ Ø§Ù„Ø­Ø¬Ø± Ø¨Ø³Ø±Ø¹Ø© Ø±ØµØ§ØµØ© ÙÙ€ Ù„ØºØ§Ù„ÙŠØ±ÙŠØŒ ÙˆÙ…Ø®Ø§Ø·Ø± Ø¨Ù‚Ø§Ø¡ Ø«Ù‚Ø¨ Ø¹Ø§Ù…Ø± Ø¨Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ Ù…Ø§ ØªÙØ±Ù‚Ø¹Ø´ (Misfire / Ø§Ù„ØºØ§Ø·ÙŠ) Ù„ÙŠ ÙŠÙ‚Ø¯Ø± ÙŠØªÙØ±Ù‚Ø¹ Ø¨Ù€ Ø§Ù„Ù„Ù…Ø³Ø© Ø¯ Ù„Ù€ ÙƒÙˆØ¯ÙŠ Ø¯ÙŠØ§Ù„ ST7ØŒ Ø¨Ù„ Ø¥Ø¶Ø§ÙØªØ§Ù‹ Ù„Ù€ ÙƒØ§Ø² Ø§Ù„Ø³Ø§Ù…ÙŠÙ† Ù„ÙŠ ÙƒÙŠØ¨Ù‚Ø§Ùˆ ÙÙ€ Ø§Ù„Ø¬Ùˆ Ø¨Ø­Ø§Ù„ Ø£Ø­Ø§Ø¯ÙŠ Ø§Ù„ÙƒØ±Ø¨ÙˆÙ† CO ÙˆØ«Ø§Ù†ÙŠ Ø£ÙƒØ³ÙŠØ¯ Ø§Ù„Ù†ÙŠØªØ±ÙˆØ¬ÙŠÙ† NO2 Ù„ÙŠ ÙƒÙŠØ±Ø¬Ø¹Ùˆ Ø§Ù„Ù†ÙØ³ Ù…Ø³ØªØ­ÙŠÙ„Ø© ÙÙ€ Ø§Ù„ØºØ§Ù„ÙŠØ±ÙŠ.

3. Ø§Ù„Ø£Ø³Ø¨Ø§Ø¨ Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ© Ù„Ø­ÙˆØ§Ø¯Ø« Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯
Ù‡Ø§Ø¯ Ø§Ù„ÙƒÙˆØ§Ø±Ø« ÙƒØªØ¬ÙŠ Ø¨Ø§Ù„Ø®ØµÙˆØµ Ù…Ù†:
- ØºÙŠØ§Ø¨ Ø£Ùˆ Ø¶Ø¹Ù Ø§Ù„Ø¨ÙˆÙƒÙ„Ø§Ø¬ Ø¯ÙŠØ§Ù„ Ù„ØºØ§Ù„ÙŠØ±ÙŠ Ø§Ù„Ù…Ø¤Ø¯ÙŠØ© Ù„Ù„ØªÙŠØ±ØŒ ÙˆØªÙ‡Ø§ÙˆÙ† Ø§Ù„Ø³Ù†ØªÙŠÙ†ÙŠÙ„ (Ø§Ù„Ø­Ø±Ø§Ø³ Ø¯ Ø§Ù„ØªÙŠØ±) ÙÙ€ Ø­Ø±Ø§Ø³Ø© M Ù…Ø¯Ø§Ø®Ù„.
- Ø§Ø³ØªØ¹Ù…Ø§Ù„ Ø§Ù„ØªÙŠÙ„ÙŠÙÙˆÙ†Ø§Øª ÙˆÙ„Ø§ Ø±Ø§Ø¯ÙŠÙˆØ§Øª Ø¯ Ù„Ù€ ÙƒÙˆÙ†Ø¯ ÙƒÙŠØ¯ÙŠØ±Ùˆ Ù…ÙˆØ¬Ø§Øª ÙƒØªÙ‚Ø¯Ø± ØªØ¯Ù…Ø± Ø§Ù„Ø¯ÙŠØªÙˆÙ†Ø§ØªÙˆØ±Ø§Øª ÙˆØªÙØ±Ù‚Ø¹ Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ ÙØ¬Ø£Ø©.
- ØªØ³Ø±Ø¹ Ø§Ù„Ø®Ø¯Ø§Ù…Ø© ÙˆØ±Ø¬ÙˆØ¹Ù‡Ù… Ù„Ù€ Ù„ÙØ±ÙˆÙ† Ù‚Ø¨Ù„ Ù…Ø±ÙˆØ± 30 Ø¯Ù‚ÙŠÙ‚Ø© Ø¯ Ø§Ù„ØªÙ‡ÙˆÙŠØ© Ø§Ù„Ø¥Ø¬Ø¨Ø§Ø±ÙŠØ©.
- Ù…Ø­Ø§ÙˆÙ„Ø© ØªØ­ÙŠÙŠØ¯ Ø§Ù„Ø­ÙØ± Ø§Ù„Ù…ÙŠØªØ© Ø§Ù„Ù„ÙŠ Ø¨Ø´ØªÙ‰ Ø§Ù„Ø·Ø±Ù‚ Ø¨Ù„Ø§ Ø¨Ø±ÙˆØªÙˆÙƒÙˆÙ„ Ø³Ù„Ø§Ù…Ø© Ø±Ø³Ù…ÙŠ.

4. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© ÙˆØ·Ø±ÙŠÙ‚Ø© Ø§Ù„Ù…Ø­Ø§Ø±Ø¨Ø© (L-WI7TAYA)
Ø¨Ø§Ø´ Ù†Ø¯ÙŠØ±Ùˆ ØªÙŠØ± Ù…Ø«Ø§Ù„ÙŠ ÙˆØ¢Ù…Ù†ØŒ Ø§ØªØ¨Ø¹ Ù‡Ø§Ø¯ Ø§Ù„Ù…ÙŠØ²ÙˆØ±Ø§Øª:
- ÙˆØ¬Ø¯ Ø´Ù…Ø§ Ø¯ Ø§Ù„ØªÙŠØ± Ù…Ø¶Ø¨ÙˆØ· ÙˆÙ…Ø·Ø§Ø¨Ù‚ Ù„Ø·Ø¨ÙŠØ¹Ø© Ø§Ù„ØµØ®Ø± Ø§Ù„Ø¬ÙŠÙˆÙ„ÙˆØ¬ÙŠ.
- Ø­ÙŠØ¯ ÙƒÙˆÙ„Ø§ ØªÙ„ÙÙˆÙ† ÙˆÙ„Ø§ Ø±Ø§Ø¯ÙŠÙˆ Ø¹Ù„Ù‰ Ø§Ù„Ø£Ù‚Ù„ 10 Ù…ØªØ± Ù…Ù† Ø¨Ù„Ø§ØµØ© Ø´Ø­Ù† Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯.
- Ø¯ÙŠØ± Ø¨ÙˆÙƒÙ„Ø§Ø¬ ÙÙŠØ²ÙŠÙƒ Ù„Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø·Ø±Ù‚ Ø§Ù„Ù…Ø¤Ø¯ÙŠØ© Ø¨Ù€ Ø³Ù„Ø§Ø³Ù„ Ø­Ù…Ø±Ø§Ø¡ ÙˆØ­Ø±Ù‘Ø§Ø³ ØªÙŠØ± ÙˆØ§Ù‚ÙÙŠÙ† ÙÙ€ Ù†Ù‚Ø§Ø· Ø¢Ù…Ù†Ø©.
- ØªÙØ±ÙƒÙŠØ¹ Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ ÙƒÙŠØ¯Ø§Ø± Ø¯ÙŠÙ…Ø§ Ù…Ù† ØºØ±ÙØ© Ø§Ù„ØªØ­ÙƒÙ… Ø§Ù„ÙÙˆÙ‚ ÙÙ€ Ø§Ù„Ø³ÙˆØ±ÙØ§Ø³ ÙˆÙ„Ø§ Ù…Ù† Ø¢Ø¨Ø±ÙŠ ØªÙŠØ± Ù…Ø¨Ù„Ø§Ù†Ø¯ÙŠ ÙˆÙ…ØµØ§Ø¯Ù‚ Ø¹Ù„ÙŠÙ‡.

5. ÙÙŠ Ø­Ø§Ù„Ø© Ø§Ù„Ø®Ø·Ø± ÙˆØ§Ù„Ø®Ø§ØªÙ…Ø© (ILA KAN L-KHATAR)
Ø¥ÙŠÙ„Ø§ Ø¨Ù† Ù„ÙŠÙƒÙ… Ø´ÙŠ Ø«Ù‚Ø¨ Ø¹Ø§Ù…Ø± Ø¨Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ Ù…Ø§ ØªÙØ±Ù‚Ø¹Ø´ ÙÙ€ Ù„ÙØ±ÙˆÙ† Ø¯ Ø§Ù„Ø®Ø¯Ù…Ø©ØŒ Ø­Ø¨Ø³ Ø§Ù„Ù€ ST7 ÙÙ€ Ø§Ù„Ø¨Ù„Ø§ØµØ©! Ø®Ø±Ø¬ ÙƒØ§Ø¹ Ø§Ù„Ø®Ø¯Ø§Ù…Ø© Ù…Ù† Ø²ÙˆÙ†ØŒ Ø³Ø¯ Ø§Ù„Ø¨Ù„Ø§ØµØ© Ø¨Ù€ Ø¨Ø§Ù†Ùˆ Ø¯ Ø§Ù„Ø®Ø·Ø± ÙˆØµØ¯ÙŠ Ø¯ØºÙŠØ§ Ø§Ù„Ø¨ÙˆØªÙÙˆ ÙˆØ§Ù„Ø´Ø§Ù Ø¯ Ø§Ù„Ø®Ø°Ù…Ø©. Ù…Ø§ ØªØ­Ø§ÙˆÙ„Ø´ ØªØ­ÙŠØ¯ Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ Ø¨Ù€ ÙŠØ¯ÙŠÙƒ ÙˆÙ„Ø§ Ø¨Ù€ Ù„Ø¨Ø§Ù†Ø³. Ù‚Ø§Ù†ÙˆÙ† Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† ÙˆØ§Ø¶Ø­ ÙˆÙƒÙŠØ­Ù…ÙŠÙƒ Ø¨Ø­Ù‚ Ø§Ù„Ø±ÙØ¶ ÙÙ€ Ø§Ù„Ø¨Ù„Ø§ØµØ© Ø§Ù„Ù…Ø´ÙƒÙˆÙƒ ÙÙŠÙ‡Ø§. Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠ ÙƒÙˆÙ„Ø´ÙŠ.`
    },
    summary: 'Le tir de mine est l\'Ã¢me de l\'abattage, mais il exige une discipline de fer. La vie de tous dÃ©pend du respect des procÃ©dures de tir.',
    technology: [
      'DÃ©tonateurs Ã©lectroniques programmables.',
      'Explosifs en Ã©mulsion pompables plus sÃ»rs.',
      'Logiciels de simulation de tir (Orica/BME).'
    ],
    laws: [
      'Dahir 1954 sur les explosifs au Maroc.',
      'ArrÃªtÃ© 123-01 sur le transport des poudres.',
      'ProcÃ©dure standard TIR HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'DÃ©tonation intempestive', description: 'Explosion non contrÃ´lÃ©e.' },
      { title: 'Projection massive', description: 'Atteinte des structures ou personnels.' },
      { title: 'RatÃ© de tir', description: 'Danger cachÃ© lors de la reprise au front.' }
    ],
    goldenRules: [
      'Une personne = Une zone de sÃ©curitÃ© vidÃ©e.',
      'Ã‰loigner toute flamme ou GSM prÃ¨s des explosifs.',
      'Ne jamais reprendre un travail on un ratÃ© sans procÃ©dure spÃ©cifique.'
    ],
    didYouKnow: 'Le boutefeu est le seul responsable lÃ©gal du pÃ©rimÃ¨tre de tir lors du dynamitage.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Qui peut manipuler les explosifs ?', options: ['Tout mineur', 'Boutefeu habilitÃ© uniquement', 'Le mÃ©canicien'], correctAnswer: 1 },
      { question: 'En cas de ratÃ© de tir, combien de temps d\'attente ?', options: ['5 min', '30 min minimum', '2 heures'], correctAnswer: 1 },
      { question: 'OÃ¹ stocke-t-on les dÃ©tonateurs ?', options: ['Avec l\'explosif', 'Dans un coffret sÃ©parÃ© et cadenassÃ©', 'Ã€ la laverie'], correctAnswer: 1 },
      { question: 'Signal sonore avant tir ...', options: ['Facultatif', 'Obligatoire (SirÃ¨ne)', 'Seulement si bruit'], correctAnswer: 1 },
      { question: 'Les fumÃ©es de tir contiennent du...', options: ['OxygÃ¨ne', 'CO et NO2 (Toxiques)', 'Vapeur d\'eau'], correctAnswer: 1 },
      { question: 'Peut-on utiliser son tÃ©lÃ©phone prÃ¨s des dÃ©tonateurs ?', options: ['Oui', 'Pas Ã  moins de 10m (ondes)', 'Si on capte bien'], correctAnswer: 1 },
      { question: 'Le transport des explosifs se fait...', options: ['Dans sa poche', 'VÃ©hicule habilitÃ© ADE', 'En LHD'], correctAnswer: 1 },
      { question: 'La sÃ©curitÃ© du tir repose sur...', options: ['La chance', 'Le bouclage et gardiennage', 'Le bruit'], correctAnswer: 1 },
      { question: 'Que fait le boutefeu aprÃ¨s le tir ?', options: ['Part manger', 'Inspecte le front (VÃ©rif ratÃ©s)', 'Attend le lendemain'], correctAnswer: 1 },
      { question: 'L\'ANFO est un mÃ©lange de...', options: ['Sel et sucre', 'Nitrate d\'ammonium et fuel-oil', 'Poudre noire'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET3',
    category: 'Environnement MiniÃ¨re',
    title: 'AÃ©rage et Ventilation Primaire/Secondaire',
    introduction: 'La ventilation est le poumon de la mine. Elle assure l\'apport en oxygÃ¨ne et la dilution des polluants (gaz de tir, gaz diesel, poussiÃ¨res).',
    fullSensitisation: {
      risks: [
        'Asphyxie dans les culs-de-sac de dÃ©veloppement.',
        'Accumulation de gaz toxiques (CO/NO2) aprÃ¨s les tirs.',
        'Coup de chaleur en zone profonde d\'Oumejrane.',
        'Aspirations dangereuses prÃ¨s des gros ventilateurs.'
      ],
      prevention: [
        'Positionnement correct des gaines de ventilation secondaire.',
        'ContrÃ´le permanent des dÃ©bits au front.',
        'Interdiction d\'accÃ¨s aux zones non ventilÃ©es.',
        'Nettoyage des grilles de protection des ventilateurs.'
      ],
      kpis: [
        { label: 'DisponibilitÃ© ventilos', value: '99%' },
        { label: 'QualitÃ© d\'air au front', value: 'Optimum' },
        { label: 'Pannes signalÃ©es', value: '0' }
      ],
      speech: `SÃ‰CURITÃ‰ D'AVANT-GARDE HYDROMINES - AÃ‰RAGE ET VENTILATION PRODUITE

1. ESPRIT DE SÃ‰CURITÃ‰ & DÃ‰FINITION (R-ROU7 D S-SEKURITÃ‰)
La ventilation miniÃ¨re est l'ensemble des systÃ¨mes d'aÃ©rage primaires (grands ventilateurs de surface de type d'aspiration ou d'insufflation) et secondaires (ventilateurs locaux et gaines de ventilation souples) destinÃ©s Ã  insuffler de l'air frais respirable dans chaque recoin souterrain et Ã  Ã©vacuer ou diluer les polluants : poussiÃ¨res de silice, fumÃ©es de tir et gaz diesel d'Ã©chappement. Chez HYDROMINES, l'adage est clair : "Pas d'air, pas d'entrÃ©e". Nous considÃ©rons la qualitÃ© de l'air comme la condition absolue de la santÃ© physique de nos mineurs face aux risques d'intoxication aigus et chroniques.

2. LE DANGER & RISQUES DE GLISSEMENT (L-KHATAR)
Le danger d'un arrÃªt de ventilation ou d'un court-circuit d'air est immÃ©diat et insidieux : asphyxie par anoxie (manque d'oxygÃ¨ne dÃ©placÃ© par d'autres gaz), accumulation mortelle de Monoxyde de Carbone (CO), stress thermique extrÃªme par coup de chaleur dans les mines profondes d'Oumejrane, et empoussiÃ¨rement massif obstruant la vision et endommageant les bronches pulmonaires des foreurs et conducteurs de nos machines souterraines.

3. LES CAUSES PRINCIPALES
Le manque d'aÃ©rage dÃ©coule gÃ©nÃ©ralement de :
- L'Ã©loignement trop important des gaines de ventilation secondaire par rapport au front de taille, dÃ©passant la distance maximale de sÃ©curitÃ© de 15 mÃ¨tres.
- La dÃ©chirure, le pincement ou l'affaissement des bandes de gainage (gaines souples en plastique thermo-soudÃ©).
- La panne de courant ou la dÃ©faillance mÃ©canique des ventilateurs auxiliaires sans systÃ¨me de secours instantanÃ©.
- La mauvaise orientation des flux d'air ou des barrages de ventilation restÃ©s ouverts de maniÃ¨re accidentelle ou nÃ©gligente.

4. PRÃ‰VENTION & COMMENT PRÃ‰VENIR (L-WI7TAYA)
Pour assurer une atmosphÃ¨re fraÃ®che et respirable :
- Inspectez quotidiennement l'alignement et le positionnement correct des gaines de ventilation secondaire, maintenues Ã  moins de 15m du front de dÃ©veloppement.
- Mesurez rÃ©guliÃ¨rement le dÃ©bit d'air et la vitesse d'Ã©coulement avec un anÃ©momÃ¨tre Ã©talonnÃ© par le service HSE.
- Interdisez rigoureusement l'entrÃ©e dans toute galerie marquÃ©e par un croisement de rubalise de sÃ©curitÃ© ou de panneaux d'arrÃªt sans ventilation active.
- Nettoyez rÃ©guliÃ¨rement les filtres et les grilles de protection des ventilateurs de chantier.

5. EN CAS D'EXPOSITION (ILA KAN L-KHATAR) & CONCLUSION
DÃ¨s que vous ressentez une lourdeur de l'air, des maux de tÃªte suspectÃ©s ou un essoufflement anormal, ARRETEZ immÃ©diatement votre activitÃ©. N'attendez pas de perdre connaissance ! Ã‰vacuez calmement mais sans dÃ©lai la galerie en direction du flux d'air frais principal et informez la supervision. La santÃ© n'attend pas. Chez HYDROMINES, nous respirons l'excellence et protÃ©geons la via Ã  chaque instant de production.`,
      speechDarija: `Ù…Ø¯Ø±Ø³Ø© Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„ØªÙ‡ÙˆÙŠØ© ÙˆØ§Ù„Ø£ÙŠØ±Ø§Ø­ (Ø§Ù„ÙÙˆÙ†ØªÙŠÙ„Ù‘Ø§ØµÙŠÙˆÙ† Ø¨ÙˆØ¨Ù„ÙŠÙƒ ÙˆØ³ÙŠÙƒÙˆÙ†Ø¯ÙŠØ±)

1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© ÙˆØªØ¹Ø±ÙŠÙ (R-ROU7 D S-SEKURITÃ‰)
Ø§Ù„ØªÙ‡ÙˆÙŠØ© ÙØ§Ù„Ù…ÙŠÙ†Ø© Ù‡ÙŠ ÙƒØ§Ø¹ Ø§Ù„Ø£Ù†Ø¸Ù…Ø© Ù„ÙŠ ÙƒØªØ¬ÙŠØ¨ Ø§Ù„Ù‡ÙˆØ§ Ø§Ù„Ù†Ù‚ÙŠ ÙˆØ§Ù„ØµØ§ÙÙŠ Ù…Ù† Ø§Ù„Ø³ÙˆØ±ÙØ§Ø³ (Ø§Ù„ÙÙˆÙ†ØªÙŠÙ„Ø§Øª Ø§Ù„ÙƒØ¨Ø§Ø±) ÙˆÙƒØªØ¯ÙØ¹Ùˆ ÙØ§Ù„ØºØ§Ù„ÙŠØ±ÙŠØ§Øª Ø§Ù„ØµØºØ§Ø± Ø¹Ø¨Ø± Ø§Ù„Ù’ÙƒÙŠÙ†Ø§Øª (gaines) Ø¨Ø§Ø´ Ø§Ù„Ø®Ø¯Ø§Ù…Ø© ÙŠØªÙ†ÙØ³ÙˆØ§ Ù…Ø²ÙŠØ§Ù†ØŒ ÙˆØªÙ…Ø³Ø­ Ø§Ù„ØºØ§Ø²Ø§Øª Ø§Ù„Ø³Ø§Ù…Ø© Ø¯Ø§Ù„Ø¨Ø§Ø±ÙˆØ¯ ÙˆØ§Ù„Ø´ÙƒÙ…Ø§Ù†Ø§Øª Ø¯ÙŠØ§Ù„ Ø§Ù„ØªØ±ÙƒØ³Ø§Øª ÙˆØ§Ù„ØºØ¨Ø±Ø© Ø§Ù„Ø³ÙŠÙ„ÙŠØ³ÙŠØ© Ø§Ù„Ù…Ø³Ø¨Ø¨Ø© Ù„Ù„Ù…Ø±Ø¶. ÙÙ‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ù‚Ø§Ø¹Ø¯Ø© ÙˆØ§Ø¶Ø­Ø© ÙˆØ¨Ù„Ø§ Ù†Ù‚Ø§Ø´: "Ù…Ø§ÙƒØ§ÙŠÙ†Ø´ Ø§Ù„Ù‡ÙˆØ§ØŒ Ù…Ø§ÙƒØ§ÙŠÙ†Ø§Ø´ Ø§Ù„Ø¯Ø®Ù„Ø©". Ø¬ÙˆØ¯Ø© Ø§Ù„Ù‡ÙˆØ§ Ù„ÙŠ ÙƒØªÙ†ÙØ³ÙˆÙ‡ Ù‡ÙŠ Ø§Ù„Ø£ÙˆÙ„ÙˆÙŠØ© Ø±Ù‚Ù… ÙˆØ§Ø­Ø¯ ÙØ§Ù„ØµØ­Ø© ÙˆØ§Ù„Ø£Ù…Ø§Ù† Ø¶Ø¯ Ø§Ù„ØªØ³Ù…Ù… ÙˆØ§Ù„Ù…ÙˆØª Ø§Ù„Ø¨Ø·ÙŠØ¡.

2. Ø§Ù„Ø®Ø·Ø± ÙˆØ§Ù„Ù…Ø®Ø§Ø·Ø± Ø§Ù„ÙƒØ¨Ø±Ù‰ (L-KHATAR)
Ø§Ù„Ø®Ø·Ø± Ø¯ÙŠØ§Ù„ Ù†Ù‚Øµ Ø§Ù„Ù‡ÙˆØ§ Ø³Ø±ÙŠØ¹ ÙˆÙ…Ø®ÙÙŠ: Ø§Ù„Ø§Ø®ØªÙ†Ø§Ù‚ ÙˆÙ†Ù‚Øµ Ø§Ù„Ø£ÙƒØ³Ø¬ÙŠÙ†ØŒ Ø§Ù„ØªØ±Ø§ÙƒÙ… Ø¯Ø§Ù„ØºØ§Ø² CO Ø§Ù„Ù…Ù…ÙŠØª Ù„ÙŠ Ø¨Ù„Ø§ Ø±ÙŠØ­Ø©ØŒ Ø¶Ø±Ø¨Ø§Øª Ø§Ù„Ø´Ù…Ø³ Ø§Ù„Ù‚Ø§ØµØ­Ø© Ø¨Ø³Ø¨Ø¨ Ø§Ù„Ø³Ø®ÙˆÙ†ÙŠØ© ÙØ§Ù„Ø¨ÙŠØ± Ø§Ù„Ø£Ø¹Ù…Ù‚ Ø¯Ø£ÙˆÙ…Ø¬Ø±Ø§Ù†ØŒ ÙˆØ§Ù„Ø²ÙŠØ§Ø¯Ø© Ø¯Ø§Ù„ØºØ¨Ø±Ø© Ù„ÙŠ ÙƒØªØ¹Ù…ÙŠ ÙˆØªØ¯Ù…Ø± Ø§Ù„Ø±ÙŠØ© Ø¯Ø§Ù„ÙÙˆØ±ÙˆØ±Ø§Øª ÙˆØ§Ù„Ø´ÙˆÙÙˆØ±Ø§Øª Ø¯Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø§Øª ÙØ§Ù„ÙÙ’Ø±ÙÙˆÙ†.

3. Ø§Ù„Ø£Ø³Ø¨Ø§Ø¨ Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ© Ù„Ù…Ø´Ø§ÙƒÙ„ Ø§Ù„ØªÙ‡ÙˆÙŠØ©
Ø§Ù„Ø¶Ø¹Ù Ø¯ Ø§Ù„Ø±ÙˆØ§ÙŠØ­ ÙˆØ§Ù„Ù‡ÙˆØ§ ÙƒÙŠÙƒÙˆÙ† Ø³Ø¨Ø§Ø¨Ùˆ:
- Ø¨Ø¹Ø¯ Ø§Ù„Ù’ÙƒÙŠÙ†Ø§Øª (gaines) Ø¹Ù„Ù‰ Ù„ÙØ±ÙˆÙ† Ø¯ Ø§Ù„Ø®Ø¯Ù…Ø© Ø¨Ù…Ø³Ø§ÙØ© ÙØ§ÙŠØªØ© 15 Ù…ØªØ± Ø§Ù„Ù…Ù‚Ø±Ø±Ø© Ù‚Ø§Ù†ÙˆÙ†Ø§Ù‹.
- ØªÙ‚Ø·Ø§Ø¹ØŒ Ø¹ÙˆØ¬Ø§Ø¬ØŒ ÙˆÙ„Ø§ Ø®Ù†Ù‚ Ø§Ù„ÙƒÙŠÙ† Ø§Ù„Ø·ÙˆÙŠÙ„Ø© Ø¨Ø³Ø¨ Ø¯ÙˆØ²Ø§Ù† Ø§Ù„ØªØ±ÙƒØ³Ø§Øª ÙˆÙ„Ø§ Ø§Ù„Ø£Ù‡Ù…Ø§Ù„ ÙØ§Ù„ØªØ¹Ù„ÙŠÙ‚.
- Ù‚Ø·ÙŠØ¹ Ø§Ù„Ø¶Ùˆ Ø¯Ø§Ù„ÙÙˆÙ†ØªÙŠÙ„Ø§Øª ÙˆÙ„Ø§ Ø®Ø³Ø§Ø±Ø© Ø§Ù„Ù…Ø§Ù†Ø·ÙŠÙ†ÙˆÙ†Ø³ Ø¨Ù„Ø§ Ù…Ø§ ÙŠÙƒÙˆÙ† Ø³ÙˆÙƒÙˆØ± ÙØ§Ù„Ø¨Ù„Ø§ØµØ©.
- Ø¨ÙŠØ³ÙŠ Ø¯ Ø§Ù„Ø£Ø¨ÙˆØ§Ø¨ ÙˆØ§Ù„Ø¨Ø§Ø±Ø§Ø¬Ø§Øª Ø¯Ø§Ù„Ù’ÙÙ’ÙˆÙ†ØªÙŠÙ„Ø§Ø³ÙŠÙˆÙ† Ù„ÙŠ ÙƒÙŠØ¨Ù‚Ø§Ùˆ Ù…Ø³Ø¯ÙˆØ¯ÙŠÙ† ÙˆÙ„Ø§ Ù…Ø­Ù„ÙˆÙ„ÙŠÙ† Ø¨Ø®Ù„Ù„ ØªÙƒÙ†Ø³ÙŠØ§Ù†.

4. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© ÙˆØ·Ø±ÙŠÙ‚Ø© Ø§Ù„Ù…Ø­Ø§Ø±Ø¨Ø© (L-WI7TAYA)
Ø¨Ø§Ø´ ØªØ¶Ù…Ù† Ø§Ù„Ù‡ÙˆØ§ Ø§Ù„Ù†Ù‚ÙŠ ØªØ­Øª Ø§Ù„Ø£Ø±Ø¶:
- ØªØ´ÙŠÙƒÙŠ ÙƒÙˆÙ„Ø§ Ù†Ù‡Ø§Ø± Ø§Ù„ØªØ¹Ù„ÙŠÙ‚ Ø¯Ø§Ù„Ù’ÙƒÙŠÙ†Ø§Øª ÙˆØ¨Ù‚Ø§Ø¡ Ø§Ù„Ù…Ø³Ø§ÙØ© Ø£Ù‚Ù„ Ù…Ù† 15 Ù…ØªØ± Ù…Ù† Ù„ÙØ±ÙˆÙ† Ø¯ Ø§Ù„Ø®Ø¯Ù…Ø©.
- Ø¹Ø¨Ø± Ø¯ÙÙŠØ¨ÙÙŠ Ø¯ Ø§Ù„Ù‡ÙˆØ§ Ø¨Ø§Ù„Ù’Ø¢Ù†ÙŠÙ…ÙˆÙ…ÙŠØ·Ø± Ã©talonnÃ© Ù…Ù† Ø·Ø±Ù ØªÙƒÙ†Ø³ÙŠØ§Ù† Ø¯Ø§Ù„Ù’HSE ÙØ§Ù„Ù†Ù‚Ø§Ø· Ø§Ù„Ø³Ø§Ø®Ù†Ø©.
- Ù…Ù…Ù†ÙˆØ¹ ÙƒÙ„ÙŠØ§ Ø§Ù„Ø¯Ø®ÙˆÙ„ Ù„Ø£ÙŠ ØºØ§Ù„ÙŠØ±ÙŠ Ù…Ø³Ø¯ÙˆØ¯Ø© Ø¨Ø®ÙŠØ· Ø§Ù„Ø®Ø·Ø± Ø¯Ø§Ù„Ø³ÙŠÙƒÙˆØ±ÙŠØªÙŠ Ø¥ÙŠÙ„Ø§ Ù…Ø§ ÙƒØ§Ù†ØªØ´ Ø§Ù„ÙÙˆÙ†ØªÙŠÙ„ ØªØ®Ø¯Ù… Ø¯ÙŠØ±ÙŠÙƒØª.
- Ù†Ø¸Ù Ø¯ÙŠÙ…Ø§ Ø§Ù„Ø´Ø¨Ø§Ùƒ ÙˆØ§Ù„ÙÙ„Ø§ØªØ± Ø¯Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø§Øª Ø¯Ø§Ù„ØªÙ‡ÙˆÙŠØ© Ø¨Ø§Ø´ ØªØ®Ø¯Ù… Ø§Ù„Ù…ÙˆØ·ÙˆØ±Ø§Øª Ø¨ÙƒÙˆÙ†ÙÙˆØ±.

5. ÙÙŠ Ø­Ø§Ù„Ø© Ø§Ù„Ø®Ø·Ø± ÙˆØ§Ù„Ø®Ø§ØªÙ…Ø© (ILA KAN L-KHATAR)
Ø¥ÙŠÙ„Ø§ Ø­Ø³ÙŠØªÙŠ Ø¨Ø§Ù„Ù‡ÙˆØ§ Ø«Ù‚ÙŠÙ„ØŒ Ù„Ø¯ÙˆØ®Ø© ÙˆÙ„Ø§ ÙˆØ¬Ø¹ Ø§Ù„Ø±Ø§Ø³ Ø¨Ø¯Ø§ ÙƒÙŠØ¯ÙˆØ±ØŒ Ø­Ø¨Ø³ Ø§Ù„Ø®Ø¯Ù…Ø© ÙØ§Ù„Ø¨Ù„Ø§ØµØ©! Ù…Ø§ ØªØ³Ù†Ø§Ø´ Ø­ØªÙ‰ ØªØ·ÙŠØ­ ÙˆØ¯ÙˆØ± Ø¨ÙŠÙƒ Ø§Ù„ØºÙŠØ¨ÙˆØ¨Ø©! Ø§Ø®Ø±Ø¬ Ø¯ØºÙŠØ§ Ù„Ù’Ù„Ù’ØºØ§Ù„ÙŠØ±ÙŠ Ø§Ù„ÙƒØ¨ÙŠØ±Ø© Ù„ÙŠ ÙÙŠÙ‡Ø§ Ø§Ù„Ù‡ÙˆØ§ ØºØ§Ø¯ÙŠ Ø¬Ø§Ø±ÙŠØŒ ÙˆØ¹Ù„Ù… Ø§Ù„Ø´Ø§Ù Ø¯ Ø¨ÙˆØ³Øª Ø¯ØºÙŠØ§. Ø§Ù„ØµØ­Ø© Ù‡ÙŠ Ø§Ù„Ø±Ø¨Ø­ Ø¯Ø§Ù„Ù’Ù…ÙŠÙ†Ø©. ÙÙ‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ÙƒÙˆÙ„Ø§ Ù†ÙØ³ ÙƒØ¯ÙˆØ² Ù‡ÙŠ Ø§Ù„Ø§Ù„ØªØ²Ø§Ù… Ø¯ÙŠØ§Ù„Ù†Ø§ Ø¨Ø§Ù„Ø³Ù„Ø§Ù…Ø© ÙˆØ§Ù„Ø­ÙŠØ§Ø©.`
    },
    summary: 'Pas de ventilation = Pas d\'entrÃ©e. L\'air frais doit atteindre chaque visage de travail.',
    technology: [
      'Ventilateurs Ã  haut rendement avec variateurs.',
      'Capteurs de gaz en temps rÃ©el connectÃ©s au fond.',
      'SystÃ¨mes de VOD (Ventilation on Demand).'
    ],
    laws: [
      'Loi 33-13 sur les mines.',
      'ArrÃªtÃ© nÂ° 147-08 sur l\'aÃ©rage des mines.',
      'Directives sÃ©curitÃ© HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Anoxie', description: 'Manque d\'oxygÃ¨ne dans les zones confinÃ©es.' },
      { title: 'Accumulation de gaz', description: 'Mix explosif ou toxique en cul-de-sac.' },
      { title: 'TempÃ©ratures extrÃªmes', description: 'Stress thermique en profondeur.' }
    ],
    goldenRules: [
      'Ne jamais entrer dans un front non ventilÃ©.',
      'Maintenir les canalisations de ventilation (gaines) en bon Ã©tat.',
      'ContrÃ´ler le sens et le dÃ©bit d\'air pÃ©riodiquement.'
    ],
    didYouKnow: 'La rÃ©glementation marocaine fixe un dÃ©bit d\'air frais minimum par travailleur et par engin diesel prÃ©sent au fond.',
    legalBaseIds: ['L2', 'L4'],
    quiz: [
      { question: 'Quelle est la fonction principale du ventilateur secondaire ?', options: ['Extraire l\'air', 'Pousser l\'air frais au front', 'Chauffer la mine'], correctAnswer: 1 },
      { question: 'Une gaine de ventilation percÃ©e entraÃ®ne...', options: ['Rien de grave', 'Une perte d\'efficacitÃ© massive', 'Un air plus frais'], correctAnswer: 1 },
      { question: 'Que signifie VOD ?', options: ['Ventilation On Demand', 'Video On Digital', 'Very Old Design'], correctAnswer: 0 },
      { question: 'Gaz toxique incolore inodore aprÃ¨s tir ?', options: ['OxygÃ¨ne', 'Monoxyde de carbone (CO)', 'Chlore'], correctAnswer: 1 },
      { question: 'Le dÃ©bit d\'air est mesurÃ© avec...', options: ['Un thermomÃ¨tre', 'Un anÃ©momÃ¨tre', 'Une boussole'], correctAnswer: 1 },
      { question: 'En cas de panne du ventilateur principal...', options: ['On continue', 'On Ã©vacue le fond', 'On demande'], correctAnswer: 1 },
      { question: 'L\'air viciÃ© remonte par quel circuit ?', options: ['Puits d\'entrÃ©e', 'CheminÃ©e de retour d\'air (CRA)', 'Galerie de transport'], correctAnswer: 1 },
      { question: 'Le CO est dangereux car il se fixe sur...', options: ['Les os', 'L\'hÃ©moglobine du sang', 'La peau'], correctAnswer: 1 },
      { question: 'Une zone avec un ruban rouge signifie...', options: ['FÃªte', 'EntrÃ©e interdite (danger gaz/blocs)', 'Zone VIP'], correctAnswer: 1 },
      { question: 'La ventilation dilue aussi...', options: ['Le minerai', 'La poussiÃ¨re de silice', 'L\'argent'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET4',
    category: 'HygiÃ¨ne & SantÃ©',
    title: 'Gaz de Mine et DÃ©tection (CO, NO2, H2S)',
    introduction: 'Invisibles et souvent inodores, les gaz de mine sont des tueurs silencieux. La dÃ©tection portable est la seule protection efficace.',
    fullSensitisation: {
      risks: [
        'Intoxication fatale par le Monoxyde de Carbone (CO).',
        'LÃ©sions pulmonaires par les gaz NO2 des engins diesel.',
        'Irritation oculaire par les poussiÃ¨res de silice.',
        'Anoxie par dÃ©placement de l\'oxygÃ¨ne.'
      ],
      prevention: [
        'Port du dÃ©tecteur de gaz multi-cellule obligatoire.',
        'Formation au "Bump Test" du dÃ©tecteur avant d\'entrer.',
        'Ã‰vacuation immÃ©diate si l\'alarme retentit.',
        'Dilution par aÃ©rage forcÃ© lors du marinage.'
      ],
      kpis: [
        { label: 'DÃ©tecteurs calibrÃ©s', value: '100%' },
        { label: 'Bump tests faits', value: '98%' },
        { label: 'Incidents gaz', value: '0' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - GAZ ET DÃ‰TECTION. \n\n1. ESPRIT DE SÃ‰CURITÃ‰ : La vigilance est notre sixiÃ¨me sens. Un mineur HYDROMINES ne parie jamais sa vie sur une intuition, il fait confiance Ã  ses instruments de mesure. \n\n2. LES RISQUES : Le monoxyde de carbone (CO) et les oxydes d\'azote (NO2) sont inodores et mortels. L\'anoxie (manque d\'oxygÃ¨ne) vous endort pour de bon en quelques secondes. \n\n3. PRÃ‰VENTION : Le dÃ©tecteur portable est votre assurance vie. Bump-test obligatoire chaque matin. Portez-le toujours prÃ¨s de vos voies respiratoires (zone du cou). \n\n4. EN CAS D\'EXPOSITION : Si votre dÃ©tecteur bipe, n\'attendez pas ! Cessez toute activitÃ©, Ã©vacuez vers une zone aÃ©rÃ©e et informez la supervision. Le signal de l\'appareil est un ordre d\'Ã©vacuation, pas une suggestion.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ù„Ù€ ÙƒØ§Ø² ÙˆØ§Ù„Ø¯ÙŠØªÙŠÙƒØ³ÙŠÙˆÙ†. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ø¨Ø§Ù„ Ù‡Ùˆ ÙƒÙ„Ø´ÙŠ Ø¹Ù†Ø¯Ù†Ø§. Ø§Ù„Ù…Ø§ÙŠÙ†ÙˆØ± Ø¯ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† Ù…Ø§ÙƒÙŠÙ‚Ù…Ø±Ø´ Ø¨Ø­ÙŠØ§ØªÙˆØŒ ÙƒØ§ÙŠØªÙŠÙ‚ ÙÙ€ Ù„Ù…Ø§ØªÙŠØ±ÙŠÙ„ Ø¯ Ø§Ù„Ø­Ø³Ø§Ø¨. \n\n2. Ø§Ù„Ø®Ø·Ø±: Ù„Ù€ ÙƒØ§Ø² CO Ùˆ NO2 Ù…Ø§Ø¹Ù†Ø¯Ù‡Ù…Ø´ Ø§Ù„Ø±ÙŠØ­Ø© ÙˆÙƒÙŠÙ‚ØªÙ„Ùˆ. Ø§Ù„Ù†Ù‚Øµ Ø¯ Ù„Ù€ ÙƒØ³Ø¬ÙŠÙ† ÙƒÙŠÙ†Ø¹Ø³Ùƒ Ù„Ù€ Ù„Ø£Ø¨Ø¯ ÙÙ€ Ø«ÙˆØ§Ù†ÙŠ. \n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø§Ù„Ø¯ÙŠØªÙŠÙƒØªÙˆØ± Ø¨ÙˆØ±Ø·Ø§Ø¨Ù„ Ù‡Ùˆ Ù„Ù€ Ù„Ù…Ø§Ù† Ø¯ÙŠØ§Ù„Ùƒ. Ø¨ÙˆÙ…Ø¨-Ø·ÙŠØ³Øª Ø¶Ø±ÙˆØ±ÙŠ ÙƒÙ„ ØµØ¨Ø§Ø­. Ø¯ÙŠØ±Ùˆ Ø¯ÙŠÙ…Ø§ Ù‚Ø±ÙŠØ¨ Ù„Ù€ Ø§Ù„Ù†ÙØ³ Ø¯ÙŠØ§Ù„Ùƒ (Ø¬Ù‡Ø© Ø§Ù„Ø¹Ù†Ù‚). \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ ØµÙˆÙ†Ø§ Ø§Ù„Ø¯ÙŠØªÙŠÙƒØªÙˆØ±ØŒ Ù…Ø§ØªØ¹Ø·Ù„Ø´! Ø­Ø¨Ø³ Ø§Ù„Ø®Ø¯Ù…Ø©ØŒ Ø®Ø±Ø¬ Ù„Ù€ Ø§Ù„Ù‡ÙˆØ§ Ø§Ù„ØµØ§ÙÙŠ ÙˆØ¹Ù„Ù… Ø§Ù„Ø´Ø§Ù. Ø§Ù„ØµÙˆÙ† Ø¯ Ù„Ù€ Ø¨Ø§Ø±Ø§ÙŠ Ù‡Ùˆ Ø£Ù…Ø± Ø¨Ø§Ø´ ØªØ®ÙˆÙŠ Ø§Ù„Ø¨Ù„Ø§ØµØ©.'
    },
    summary: 'Le gaz ne prÃ©vient pas, le dÃ©tecteur si. Si l\'alarme sonne, l\'Ã©vacuation est immÃ©diate.',
    technology: [
      'DÃ©tecteurs multi-gaz Ã  cellules Ã©lectrochimiques.',
      'Alarmes lumineuses, sonores et vibrantes.',
      'Transmission de donnÃ©es vers la surface en temps rÃ©el.'
    ],
    laws: [
      'ArrÃªtÃ© MinistÃ©riel nÂ° 147-08.',
      'VLEP Marocaines (NM ISO).',
      'Protocole d\'urgence HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Intoxication aiguÃ«', description: 'Perte de connaissance fulgurante.' },
      { title: 'Explosion grisouteuse', description: 'Inflammation de gaz combustibles.' },
      { title: 'Effet chronique', description: 'LÃ©sions pulmonaires sur le long terme.' }
    ],
    goldenRules: [
      'VÃ©rifier l\'Ã©talonnage de son dÃ©tecteur avant chaque poste.',
      'Ã‰vacuer immÃ©diatement si les seuils d\'alerte sont atteints.',
      'PrÃªter une attention particuliÃ¨re aprÃ¨s les tirs ou en zone hydrothermale.'
    ],
    didYouKnow: 'Le Monoxyde de Carbone (CO) est le gaz le plus frÃ©quent aprÃ¨s tir, il est incolore, inodore et mortel Ã  faible dose.',
    legalBaseIds: ['L4', 'L7'],
    quiz: [
      { question: 'Quel gaz est inodore et incolore issu des tirs ?', options: ['NO2', 'CO', 'H2S'], correctAnswer: 1 },
      { question: 'Le H2S sent quoi ?', options: ['Fleurs', 'Oeuf pourri', 'Rien'], correctAnswer: 1 },
      { question: 'Si mon dÃ©tecteur sonne, je...', options: ['L\'Ã©teins', 'Ã‰vacue immÃ©diatement', 'Demande avis'], correctAnswer: 1 },
      { question: 'Que signifie VLEP ?', options: ['Valeur Limite d\'Exposition Professionnelle', 'Vitesse Libre', 'Volume Local'], correctAnswer: 0 },
      { question: 'Combien de temps faut-il attendre aprÃ¨s un tir ?', options: ['5 min', 'Selon mesure de gaz conforme', '1 heure fixe'], correctAnswer: 1 },
      { question: 'Le NO2 est issu de quoi ?', options: ['Respiration', 'Moteurs Diesel et tirs', 'Eau'], correctAnswer: 1 },
      { question: 'Un dÃ©tecteur portable doit Ãªtre portÃ©...', options: ['Dans la poche', 'Zone respiratoire (prÃ¨s du cou)', 'Ã€ la main'], correctAnswer: 1 },
      { question: 'Le test quotidien du dÃ©tecteur s\'appelle...', options: ['Crash Test', 'Bump Test', 'Mood Test'], correctAnswer: 1 },
      { question: 'Le CO bloque quoi dans le sang ?', options: ['Le sucre', 'L\'oxygÃ¨ne', 'Le calcium'], correctAnswer: 1 },
      { question: 'L\'alarme TWA mesure l\'exposition sur...', options: ['1 min', '8 heures', '1 mois'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET5',
    category: 'HygiÃ¨ne & SantÃ©',
    title: 'Gestion des PoussiÃ¨res (Silice et Humidification)',
    introduction: 'La poussiÃ¨re miniÃ¨re, particuliÃ¨rement la silice cristalline, provoque des maladies irrÃ©versibles comme la silicose.',
    fullSensitisation: {
      risks: [
        'Silicose : Maladie pulmonaire irrÃ©versible.',
        'RÃ©duction de visibilitÃ© pour les opÃ©rateurs de ST2D.',
        'Accidents de circulation par manque de visibilitÃ©.',
        'Contamination des filtres Ã  air des engins.'
      ],
      prevention: [
        'Arrosage systÃ©matique avant le chargement (Marinage).',
        'Forage humide (Wet drilling) obligatoire.',
        'Port du masque FFP3 dans les zones signalÃ©es.',
        'Maintenance des systÃ¨mes d\'arrosage sur les engins.'
      ],
      kpis: [
        { label: 'Points d\'eau actifs', value: '100%' },
        { label: 'Masques distribuÃ©s', value: '120/mois' },
        { label: 'Analyses silice', value: 'Conforme' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - SILICE ET POUSSIÃˆRES. \n\n1. ESPRIT DE SÃ‰CURITÃ‰ : Vos poumons sont votre capital santÃ©. f HYDROMINES, nous protÃ©geons l\'avenir de nos mineurs en gardant nos galeries propres et humides. \n\n2. LES RISQUES : La silice cristalline provoque la silicose, une maladie mortelle et irrÃ©versible. La visibilitÃ© rÃ©duite par la poussiÃ¨re augmente aussi le risque de collision. \n\n3. PRÃ‰VENTION : RÃ¨gle absolue : Pas d\'eau, pas de travail. Arrosez systÃ©matiquement les tas avant chargement. Forage humide obligatoire. \n\n4. EN CAS D\'EXPOSITION : Si une zone est trop poussiÃ©reuse, portez votre masque FFP3 et demandez un arrosage supplÃ©mentaire. Ne respirez jamais le nuage de poussiÃ¨re direct d\'une foreuse.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„ØºØ¨Ø±Ø© ÙˆØ§Ù„Ø³ÙŠÙ„ÙŠØ³. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ø±ÙŠØ© Ø¯ÙŠØ§Ù„ÙƒÙ… Ù‡ÙŠ Ø§Ù„Ø­ÙŠØ§Ø© Ø¯ÙŠØ§Ù„ÙƒÙ…. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ÙƒÙ†Ø­Ù…ÙŠÙŠÙˆ Ø§Ù„Ù…Ø³ØªÙ‚Ø¨Ù„ Ø¯ Ø§Ù„Ù…Ø§ÙŠÙ†ÙˆØ± Ø¨Ù€ ØºØ§Ù„ÙŠØ±Ø§Ø§Øª Ù†Ù‚ÙŠÙŠÙ† ÙˆÙØ§Ø²ÙƒÙŠÙ†. \n\n2. Ø§Ù„Ø®Ø·Ø±: Ø§Ù„Ø³ÙŠÙ„ÙŠØ³ ÙƒÙŠØ¯ÙŠØ± Ù…Ø±Ø¶ Ø§Ù„Ø³ÙŠÙ„ÙŠÙƒÙˆØ² Ù„ÙŠ Ù…Ø§Ø¹Ù†Ø¯Ù‡ÙˆØ´ Ø§Ù„Ø¯ÙˆØ§. Ùˆ Ø§Ù„ØºØ¨Ø±Ø© ÙƒØªØ¹Ù…ÙŠ Ø§Ù„Ø´ÙˆÙ ÙˆÙƒØªØ²Ø§Ø¯ Ø§Ù„Ø±ÙŠØ³Ùƒ Ø¯ Ø§Ù„ÙƒØ³ÙŠØ¯Ø©. \n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø§Ù„Ù‚Ø§Ø¹Ø¯Ø©: Ù…Ø§ÙƒØ§ÙŠÙ†Ø´ Ø§Ù„Ù…Ø§ØŒ Ù…Ø§ÙƒØ§ÙŠÙ†Ø§Ø´ Ø§Ù„Ø®Ø¯Ù…Ø©. Ø§Ù„Ø±Ø´ Ø¯ Ø§Ù„Ù…Ø§ Ù‚Ø¨Ù„ Ù…Ø§ ØªØ´Ø§Ø±Ø¬ÙŠ. Ø§Ù„ÙÙˆØ±Ø§Ø¬ Ø¨Ù€ Ø§Ù„Ù…Ø§ Ø¶Ø±ÙˆØ±ÙŠ. \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ Ø§Ù„Ø¨Ù„Ø§ØµØ© ÙÙŠÙ‡Ø§ Ø§Ù„ØºØ¨Ø±Ø© Ø¨Ø²Ø§ÙØŒ Ø±ÙƒØ¨ Ø§Ù„Ù…Ø§Ø³Ùƒ FFP3 ÙˆØ·Ù„Ø¨ Ø§Ù„Ù…Ø§ Ø²Ø§ÙŠØ¯. Ù…Ø§ØªÙ†ÙØ³Ø´ Ø§Ù„ØºØ¨Ø±Ø© Ø¯ Ù„Ù€ ÙÙˆØ±ÙˆØ² Ø¯ÙŠØ±ÙŠÙƒØª.'
    },
    summary: 'L\'eau est l\'ennemie de la poussiÃ¨re mais l\'alliÃ©e du mineur. Pas de forage sans eau, pas de chargement sans arrosage.',
    technology: [
      'Brumisateurs haute pression aux points de transfert.',
      'Capteurs de poussiÃ¨re laser fixes et portables.',
      'SystÃ¨mes d\'arrosage automatisÃ©s sur LHD.'
    ],
    laws: [
      'Loi 12-18 sur les maladies professionnelles (Maroc).',
      'ArrÃªtÃ© nÂ° 147-08.',
      'Recommandations de l\'OMS sur la silice.'
    ],
    criticalRisks: [
      { title: 'Silicose', description: 'Maladie pulmonaire fibreuse irrÃ©versible.' },
      { title: 'RÃ©duction de visibilitÃ©', description: 'Risque accru d\'accidents de circulation.' },
      { title: 'Irritations ORL', description: 'Inflammations chroniques.' }
    ],
    goldenRules: [
      'Arrosage systÃ©matique des tas de minerai lors du chargement.',
      'Utilisation systÃ©matique d\'eau lors des forations.',
      'Port de masque FFP3 conforme dans les zones empoussiÃ©rÃ©es.'
    ],
    didYouKnow: 'L\'arrosage correct peut rÃ©duire de plus de 80% l\'empoussiÃ©rage d\'une galerie.',
    legalBaseIds: ['L3', 'L4'],
    quiz: [
      { question: 'Comment appelle-t-on le forage sans eau ?', options: ['Forage efficace', 'Forage Ã  sec (interdit)', 'Forage pneumatique'], correctAnswer: 1 },
      { question: 'Quelle est la protection respiratoire recommandÃ©e contre la poussiÃ¨re fine ?', options: ['Filtre Ã  charbon', 'Masque chirurgical', 'Masque FFP3 ou Ã©quivalent'], correctAnswer: 2 },
      { question: 'L\'arrosage doit Ãªtre fait...', options: ['Une fois par jour', 'En continu lors des phases critiques', 'Seulement si l\'ingÃ©nieur passe'], correctAnswer: 1 },
      { question: 'La silice cristalline peut causer...', options: ['Le rhume', 'La silicose', 'Rien'], correctAnswer: 1 },
      { question: 'Le forage "humide" sert Ã ...', options: ['Nettoyer la roche', 'Capter la poussiÃ¨re Ã  la source', 'Faire joli'], correctAnswer: 1 },
      { question: 'OÃ¹ se dÃ©pose la silice ?', options: ['Dans le foie', 'Dans les alvÃ©oles pulmonaires', 'Dans l\'estomac'], correctAnswer: 1 },
      { question: 'Un masque FFP3 est-il rÃ©utilisable Ã©ternellement ?', options: ['Oui', 'Non, saturable et jetable', 'Si on le lave'], correctAnswer: 1 },
      { question: 'La poussiÃ¨re rÃ©duit aussi...', options: ['La visibilitÃ© des engins', 'Le poids du minerai', 'La vitesse du son'], correctAnswer: 0 },
      { question: 'La "brumisation" est utile...', options: ['En surface', 'Aux points de chute de minerai', 'Dans les bureaux'], correctAnswer: 1 },
      { question: 'Le taux de silice dans l\'air est contrÃ´lÃ© par...', options: ['Le nez', 'Des prÃ©lÃ¨vements sur pompe individuelle', 'Le regard'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET6',
    category: 'OpÃ©rations',
    title: 'Circulation Engins (LHD, Camions) et SÃ©curitÃ© PiÃ©tonne',
    introduction: 'La cohabitation piÃ©tons/engins dans des galeries Ã©troites est critique. Les angles morts sont les ennemis des opÃ©rateurs.',
    fullSensitisation: {
      risks: [
        'Heurt de piÃ©ton par un ST7 ou ST2G en rampe.',
        'Collision frontale dans les virages des galeries de 9mÂ².',
        'Ã‰crasement dans les zones de chargement Ã©troites.',
        'Perte de contrÃ´le d\'un camion sur piste glissante.'
      ],
      prevention: [
        'Contact radio obligatoire avant tout croisement.',
        'PrioritÃ© absolue aux engins qui montent en rampe.',
        'Utilisation des refuges piÃ©tons dÃ¨s qu\'un engin approche.',
        'VÃ©rification des freins Ã  chaque prise de poste.'
      ],
      kpis: [
        { label: 'Tests freins faits', value: '100%' },
        { label: 'Radios fonctionnelles', value: '100%' },
        { label: 'Incidents circulation', value: '0' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - CIRCULATION ET PIÃ‰TONS. \n\n1. ESPRIT DE SÃ‰CURITÃ‰ : La galerie est un espace partagÃ© oÃ¹ le respect mutuel sauve des vies. Chez HYDROMINES, la courtoisie est une rÃ¨gle de sÃ©curitÃ© majeure. \n\n2. LES RISQUES : Le heurt piÃ©ton par un ST7 ou un ST2D est souvent fatal. Les angles morts et le bruit des machines empÃªchent de vous voir ou de vous entendre. \n\n3. PRÃ‰VENTION : PiÃ©tons : utilisez les refuges et gardez le contact radio. Conducteurs : klaxonnez avant chaque dÃ©marrage et aux intersections. PrioritÃ© absolue aux engins chargÃ©s en rampe. \n\n4. EN CAS D\'EXPOSITION : Si un engin approche de votre zone sans vous avoir vu, collez-vous au parement dans un refuge ou faites des signaux lumineux avec votre lampe frontale. Ne courez jamais devant une machine.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø³ÙŠØ±ÙƒÙˆÙ„Ø§ØµÙŠÙˆÙ† ÙˆØ§Ù„Ø±Ø§Ø¬Ù„ÙŠÙ†. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ù’ØºØ§Ù„ÙŠØ±ÙŠ Ù‡ÙŠ Ø¨Ù„Ø§ØµØ© Ø¯ ÙƒÙ„Ø´ÙŠØŒ Ø§Ù„Ø§Ø­ØªØ±Ø§Ù… Ø¨ÙŠÙ†Ø§ØªÙ†Ø§ ÙƒÙŠØ¹ØªÙ‚ Ø§Ù„Ø±ÙˆØ­. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠ Ø§Ù„Ø§Ø­ØªØ±Ø§Ù…. \n\n2. Ø§Ù„Ø®Ø·Ø±: Ø§Ù„Ø¯Ù‘Ù‡Ø³ Ø£Ùˆ Ø§Ù„ÙƒØ³ÙŠØ¯Ø© Ø¯ÙŠØ§Ù„ Ø§Ù„Ø®Ø¯Ø§Ù… Ø¨Ù€ ST7 ÙˆÙ„Ø§ ST2D Ø®Ø·ÙŠØ± Ù…Ù…ÙŠØª. "Ù„ÙˆÙ†ØºÙ„ Ù…ÙˆØ±" (angle mort) ÙˆØ§Ù„ØµØ¯Ø§Ø¹ Ø¯ Ø§Ù„Ù…ÙˆØªÙˆØ± Ù…Ø§ ÙƒØ§ÙŠØ®Ù„Ù‘ÙŠÙˆØ´ Ø§Ù„Ø´ÙˆÙÙˆØ± ÙŠØ´ÙˆÙÙƒ.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø§Ù„Ø±Ø§Ø¬Ù„ÙŠÙ†: Ø¯Ø®Ù„Ùˆ Ù„Ù’Ù„Ù’Ø±ÙŠÙÙˆØ¬Ø§Øª ÙˆØ®Ø¯Ù…Ùˆ Ø§Ù„Ø±Ø§Ø¯ÙŠÙˆ. Ø§Ù„Ø´ÙˆÙÙˆØ±Ø§Øª: ØµÙˆÙ†Ùˆ Ù‚Ø¨Ù„ Ù…Ø§ ØªØ¯Ù…Ø§Ø±ÙŠÙˆ ÙˆÙÙ€ Ø§Ù„ÙƒØ±ÙˆØ§Ø²Ù…Ùˆ. Ø§Ù„Ø¨Ø±ÙŠÙˆØ±ÙŠØªÙŠ Ø¯ÙŠÙ…Ø§ Ù„Ù’Ù„Ù’Ù…Ø§ÙƒÙŠÙ†Ø§Øª Ù„ÙŠ Ù…Ø´Ø§Ø±Ø¬ÙŠØ§. \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ Ø´ÙŠ Ù…Ø§Ø´ÙŠÙ† Ù‚Ø±Ø¨Ø§Øª ÙˆÙ…Ø§Ø´Ø§ÙØªÙƒØ´ØŒ Ù„ØµÙ‚ ÙÙ€ Ø§Ù„Ø­ÙŠØ· ÙÙ€ Ø±ÙŠÙÙˆØ¬ ÙˆÙ„Ø§ Ø¯ÙŠØ± Ø§Ù„Ø¶Ùˆ Ø¨Ø§Ù„Ù„Ù‘Ø§Ù…Ø¨ Ø¯ ÙƒØ§Ø³Ùƒ Ø¯ÙŠØ§Ù„Ùƒ. Ù…Ø§ØªØ¬Ø±ÙŠØ´ Ø£Ø¨Ø¯Ø§Ù‹ Ù‚Ø¯Ø§Ù… Ø§Ù„Ù…Ø§Ø´ÙŠÙ†.'
    },
    summary: 'En galerie, l\'engin est maÃ®tre mais le conducteur est responsable. PiÃ©ton, faites-vous voir avant d\'avancer.',
    technology: [
      'SystÃ¨mes de dÃ©tection de proximitÃ© (CAS - Collision Avoidance System).',
      'CamÃ©ras 360Â° et radars de recul.',
      'Limiteurs de vitesse automatiques par zone.'
    ],
    laws: [
      'Code de la Route marocain (adaptÃ© mines).',
      'RÃ¨glement de Police des Mines.',
      'ProcÃ©dure standard circulation HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Heurt piÃ©ton/engin', description: 'Ã‰crasement souvent mortel.' },
      { title: 'Collision engin/engin', description: 'Choc frontal ou latÃ©ral.' },
      { title: 'Perte de contrÃ´le', description: 'DÃ©faillance de freinage en rampe.' }
    ],
    goldenRules: [
      'Ã‰tablir un contact visuel et confirmation radio avant d\'approcher un engin.',
      'Interdiction de circuler dans les zones de chargement sans autorisation.',
      'Respecter les zones d\'exclusion et les refuges pietons.'
    ],
    didYouKnow: 'Un conducteur de LHD (chargeur) a une visibilitÃ© quasi nulle sur son cÃ´tÃ© droit et derriÃ¨re lui lorsqu\'il charge.',
    legalBaseIds: ['L2', 'L7'],
    quiz: [
      { question: 'Quels engins de transport utilise HYDROMINES au fond ?', options: ['VÃ©los', 'ST2D, ST2G, ST7', 'Chars Ã  bÅ“ufs'], correctAnswer: 1 },
      { question: 'En galerie, qui a la prioritÃ© en gÃ©nÃ©ral ?', options: ['Le piÃ©ton', 'L\'engin qui monte', 'L\'engin qui descend'], correctAnswer: 1 },
      { question: 'Que doit faire un piÃ©ton avant de croiser un engin ?', options: ['Courir', 'Attendre le contact visuel/radio et l\'arrÃªt de l\'engin', 'Passer vite'], correctAnswer: 1 },
      { question: 'Un gyrophare bleu sur un engin indique...', options: ['Une ambulance', 'Un engin en service normal', 'Une panne'], correctAnswer: 1 },
      { question: 'La distance de sÃ©curitÃ© derriÃ¨re un camion est de...', options: ['5m', '30m minimum', '1m'], correctAnswer: 1 },
      { question: 'En rampe, le dÃ©passement est...', options: ['AutorisÃ©', 'Strictement interdit', 'Si on a une Ferrari'], correctAnswer: 1 },
      { question: 'Que signifie CAS ?', options: ['Collision Avoidance System', 'Car And Speed', 'Control Air System'], correctAnswer: 0 },
      { question: 'Le klaxon est utilisÃ©...', options: ['Pour dire bonjour', 'Avant chaque dÃ©marrage et aux intersections', 'Jamais'], correctAnswer: 1 },
      { question: 'Un refuge piÃ©ton sert Ã ...', options: ['Dormir', 'Se protÃ©ger lors du passage d\'un engin', 'Ranger des outils'], correctAnswer: 1 },
      { question: 'Le conducteur doit-il porter sa ceinture ?', options: ['Facultatif en mine', 'Obligatoire en tout temps', 'Si il veut'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET7',
    category: 'SÃ©curitÃ© Ã‰lectrique',
    title: 'Consignation Ã‰nergÃ©tique (LOTO)',
    introduction: 'Le LOTO (Lock-Out Tag-Out) sauve des vies lors de la maintenance en empÃªchant le redÃ©marrage accidentel des machines.',
    fullSensitisation: {
      risks: [
        'Ã‰lectrocution lors de l\'entretien des jumbo ou ST2D.',
        'DÃ©marrage accidentel d\'un ventilateur en cours de maintenance.',
        'LibÃ©ration de pression hydraulique rÃ©siduelle sur un flexible.',
        'Mouvement imprÃ©vu d\'une partie mÃ©canique mobile.'
      ],
      prevention: [
        'ProcÃ©dure LOTO : Une personne = Un cadenas = Une clÃ©.',
        'VÃ©rification d\'Absence de Tension (VAT) systÃ©matique.',
        'Cadenassage au point source uniquement.',
        'Signalisation claire sur le point de consignation.'
      ],
      kpis: [
        { label: 'Cadenas distribuÃ©s', value: '100%' },
        { label: 'Audits LOTO' , value: 'OK' },
        { label: 'Accidents Ã©nergie', value: '0' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - CONSIGNATION LOTO. \n\n1. ESPRIT DE SÃ‰CURITÃ‰ : La puissance des machines doit Ãªtre maÃ®trisÃ©e. Chez HYDROMINES, on ne confie jamais sa vie au hasard ou Ã  la parole d\'un collÃ¨gue, on cadenasse. \n\n2. LES RISQUES : DÃ©marrage intempestif pendant une intervention, libÃ©ration de pression hydraulique ou choc Ã©lectrique. Les consÃ©quences sont l\'Ã©crasement ou l\'Ã©lectrocution. \n\n3. PRÃ‰VENTION : ProcÃ©dure LOTO stricte. Isoler, Cadenasser, VÃ©rifier (VAT). Votre cadenas est personnel, un homme = un cadenas = une clÃ©. \n\n4. EN CAS D\'EXPOSITION : Si vous oubliez votre cadenas ou perdez votre clÃ©, n\'intervenez pas. PrÃ©venez la supervision pour une procÃ©dure de dÃ©consignation d\'urgence. Ne bricolez jamais sans sÃ©curitÃ©.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ù„ÙƒÙˆÙ†Ø³ÙŠÙ†ÙŠØ§Ø³ÙŠÙˆÙ† LOTO. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ø³ÙŠØ±ÙƒÙˆÙ„Ø§ØµÙŠÙˆÙ† Ø¯ Ù„Ù€ Ù…Ø§Ø´ÙŠÙ† Ø®Ø§Øµ Ù†ØªØ­ÙƒÙ…Ùˆ ÙÙŠÙ‡Ø§. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ù…Ø§ØªÙŠÙ‚Ø´ ÙÙ€ Ø§Ù„Ù‡Ø¶Ø±Ø© Ø¯ Ø§Ù„ØµØ§Ø­Ø¨ØŒ Ø¯ÙŠØ± Ø§Ù„ÙƒØ§Ø¯ÙŠÙ†Ø§ Ø¯ÙŠØ§Ù„Ùƒ. \n\n2. Ø§Ù„Ø®Ø·Ø±: Ù„Ù€ Ù…Ø§Ø´ÙŠÙ† ØªØ¯Ù…Ø§Ø±ÙŠ Ùˆ Ù†ØªØ§ Ø®Ø¯Ø§Ù…ØŒ Ù„Ù€ Ø¨Ø±ÙŠØ³ÙŠÙˆÙ† Ø¯ Ø§Ù„Ø²ÙŠØª ÙˆÙ„Ø§ Ø§Ù„Ø¶Ùˆ. ÙŠÙ‚Ø¯Ø± ÙŠÙƒÙˆÙ† Ø§Ù„Ø³Ø­Ù‚ ÙˆÙ„Ø§ Ø§Ù„ØµØ¯Ù…Ø© Ø¨Ù€ Ø§Ù„Ø¶Ùˆ. \n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø§Ù„Ø·Ø±ÙŠÙ‚Ø© Ø¯ LOTO Ø¨Ø§ÙŠÙ†Ø©. Ù‚Ø·Ø¹ØŒ Ø³Ø¯ Ø¨Ù€ Ø§Ù„ÙƒØ§Ø¯ÙŠÙ†Ø§ØŒ ÙˆØ´ÙŠÙƒÙŠ (VAT). Ø§Ù„ÙƒØ§Ø¯ÙŠÙ†Ø§ Ø¯ÙŠØ§Ù„Ùƒ Ø¨ÙˆØ­Ø¯Ùƒ. \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ Ù†Ø³ÙŠØªÙŠ Ø§Ù„ÙƒØ§Ø¯ÙŠÙ†Ø§ ÙˆÙ„Ø§ ØªÙˆØ¯Ø± Ùƒ Ø§Ù„Ø³Ø§Ø±ÙˆØªØŒ Ù…Ø§ØªÙØªØ­Ø´ Ù„Ù€ Ù…Ø§ÙƒÙŠÙ†Ø©. Ø¹Ù„Ù… Ø§Ù„Ø´Ø§Ù Ø¨Ø§Ø´ ÙŠØ¯ÙŠØ±Ùˆ Ù„Ù€ Ø±ÙŠØ¬Ù†Ø³. Ù…Ø§ØªÙ„Ø§Ø¹Ø¨Ø´ Ù…Ø¹ Ø§Ù„Ø®Ø·Ø±.'
    },
    summary: 'Le cadenas est votre assurance vie. Ne travaillez jamais sur une machine qui n\'est pas Ã  l\'arrÃªt sÃ©curisÃ©.',
    technology: [
      'Dispositifs de blocage universels pour vannes et disjoncteurs.',
      'Mobiles de consignation avec QR code.',
      'Cadenas de haute sÃ©curitÃ© avec clÃ©s non duplicables.'
    ],
    laws: [
      'Norme NM 06.1.100.',
      'Directive OSHA 29 CFR 1910.147 (rÃ©fÃ©rentiel intl).',
      'Standard LOTO HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'RedÃ©marrage intempestif', description: 'Pincement ou Ã©crasement du technicien.' },
      { title: 'DÃ©charge rÃ©siduelle', description: 'Choc Ã©lectrique mÃªme aprÃ¨s coupure.' },
      { title: 'Projection de fluide', description: 'Pression hydraulique non libÃ©rÃ©e.' }
    ],
    goldenRules: [
      'Une personne = Un cadenas = Une clÃ©.',
      'VÃ©rifier systÃ©matiquement l\'absence de tension (VAT) ou de pression.',
      'Ne jamais confier son cadenas Ã  un tiers.'
    ],
    didYouKnow: 'Plus de 10% des accidents graves en industrie sont liÃ©s Ã  une mauvaise consignation des Ã©nergies.',
    legalBaseIds: ['L3', 'L7'],
    quiz: [
      { question: 'Qui doit retirer le cadenas de consignation ?', options: ['Le chef', 'La personne qui l\'a posÃ©', 'L\'Ã©lectricien'], correctAnswer: 1 },
      { question: 'L\'Ã©tape la plus importante aprÃ¨s la coupure est...', options: ['Le test de dÃ©marrage (VÃ©rif Ã©nergie)', 'Prendre une photo', 'Partir manger'], correctAnswer: 0 },
      { question: 'Le LOTO s\'applique Ã ...', options: ['L\'Ã©lec seulement', 'Toutes les Ã©nergies', 'Gros engins seulement'], correctAnswer: 1 },
      { question: 'Une consigne LOTO doit comporter...', options: ['Un cadenas et une Ã©tiquette de signalisation', 'Uniquement un scotch', 'Rien'], correctAnswer: 0 },
      { question: 'Puis-je utiliser le cadenas d\'un collÃ¨gue ?', options: ['Oui', 'Non, c\'est strictement personnel', 'Si il est absent'], correctAnswer: 1 },
      { question: 'OÃ¹ garde-t-on la clÃ© du cadenas LOTO ?', options: ['Sur la machine', 'Dans sa poche', 'Au bureau'], correctAnswer: 1 },
      { question: 'VAT signifie...', options: ['VÃ©rification Absence de Tension', 'Volume Air Total', 'Vitesse Auto'], correctAnswer: 0 },
      { question: 'Une Ã©nergie rÃ©siduelle peut Ãªtre...', options: ['Un condensateur chargÃ©', 'Une pression d\'huile', 'Les deux'], correctAnswer: 2 },
      { question: 'Si je perds ma clÃ©, j\'utilise...', options: ['Une meuleuse en cachette', 'La procÃ©dure de bris de cadenas officielle', 'Un marteau'], correctAnswer: 1 },
      { question: 'Le LOTO est obligatoire pour...', options: ['La maintenance', 'Le nettoyage', 'Les deux'], correctAnswer: 2 }
    ]
  },
  {
    id: 'ET8',
    category: 'SÃ©curitÃ© Ã‰lectrique',
    title: 'Risques Ã‰lectriques Souterrains',
    introduction: 'L\'humiditÃ© et le confinement des mines souterraines amplifient le risque d\'Ã©lectrisation et d\'incendie Ã©lectrique.',
    fullSensitisation: {
      risks: [
        'Choc Ã©lectrique sur les cÃ¢bles souples blessÃ©s par les ST2G.',
        'Incendie de coffret par infiltration d\'humiditÃ©.',
        'Court-circuit sur les pompes d\'exhaure de Koudiat Aicha.',
        'Explosion de transformateur en galerie confinÃ©e.'
      ],
      prevention: [
        'Suspension systÃ©matique des cÃ¢bles en galerie.',
        'ContrÃ´le de l\'isolement des Ã©quipements mobiles.',
        'Utilisation de prises et coffrets Ã©tanches (IP67).',
        'Mise Ã  la terre vÃ©rifiÃ©e de toutes les carcasses.'
      ],
      kpis: [
        { label: 'DÃ©fauts isolements', value: '<3/trim' },
        { label: 'ContrÃ´les cÃ¢bles faits', value: '100%' },
        { label: 'Pannes Ã©lectriques', value: 'Minimes' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - Ã‰LECTRICITÃ‰ ET HUMIDITÃ‰. \n\n1. ESPRIT DE SÃ‰CURITÃ‰ : La rigueur Ã©lectrique est le socle de notre sÃ©curitÃ©. Chez HYDROMINES, nous traitons chaque cÃ¢ble comme une source potentielle de danger mortel nÃ©cessitant un respect total du matÃ©riel. \n\n2. LES RISQUES : L\'humiditÃ© souterraine transforme tout dÃ©faut d\'isolation en piÃ¨ge d\'Ã©lectrocution. Un cÃ¢ble au sol peut Ãªtre blessÃ© par un engin et devenir une mise Ã  la terre mortelle. \n\n3. PRÃ‰VENTION : Suspension systÃ©matique des cÃ¢bles souples. Inspection visuelle avant branchement. Ã‰tanchÃ©itÃ© absolue des coffrets (IP67). \n\n4. EN CAS D\'EXPOSITION : Si vous voyez un arc Ã©lectrique ou un cÃ¢ble fumant, ne vous approchez pas ! Alertez immÃ©diatement les Ã©lectriciens et barrez la zone. L\'Ã©lectricitÃ© ne pardonne pas, soyez vigilants.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¶Ùˆ ÙˆØ§Ù„Ø±Ø·ÙˆØ¨Ø©. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ù†Ø¸Ø§Ù… ÙÙ€ Ø§Ù„Ø¶Ùˆ Ù‡Ùˆ Ø§Ù„Ø£Ø³Ø§Ø³ Ø¯ Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ø¯ÙŠØ§Ù„Ù†Ø§. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø£ÙŠ Ø³Ù„Ùƒ Ø®Ø§ØµÙƒ ØªØ­ØªØ±Ù…Ùˆ Ø¨Ø²Ø§Ù Ø¨Ø§Ø´ ØªÙˆÙ„ÙŠ Ù…Ø²ÙŠØ§Ù†. \n\n2. Ø§Ù„Ø®Ø·Ø±: Ø§Ù„Ù…Ø§ Ù…Ø¹ Ø§Ù„Ø¶Ùˆ Ø®Ø·ÙŠØ± Ø¨Ø²Ø§Ù. Ø³Ù„Ùƒ ÙÙ€ Ø§Ù„Ø£Ø±Ø¶ ÙŠÙ‚Ø¯Ø± ÙŠØªÙ‚Ø·Ø¹ Ø¨Ù€ Ø´ÙŠ Ù…Ø§Ø´ÙŠÙ† ÙˆÙŠÙ‚ØªÙ„ Ø´ÙŠ ÙˆØ§Ø­Ø¯. \n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø¹Ù„Ù‘Ù‚ Ø§Ù„Ø³Ù„ÙˆÙƒØ© Ø¶Ø±ÙˆØ±ÙŠ. Ø´ÙˆÙ Ù…Ø²ÙŠØ§Ù† Ù‚Ø¨Ù„ Ù…Ø§ ØªØ¨Ø±Ø§Ù†Ø´ÙŠ. Ø³Ø¯ Ù„Ù€ Ø¨ÙˆØ§Ø·Ø§Øª Ø¯ Ø§Ù„Ø¶Ùˆ Ù…Ø²ÙŠØ§Ù†. \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ Ø´ÙØªÙŠ Ø§Ù„Ø¶Ùˆ ÙƒÙŠØ·ÙŠØ± ÙˆÙ„Ø§ Ø§Ù„Ø±ÙŠØ­Ø© Ø¯ Ø§Ù„Ø­Ø±Ø§Ù‚ØŒ Ù…Ø§ØªÙ‚Ø±Ø¨Ø´! Ø¹ÙŠØ· Ù„Ù€ Ù„ÙƒØªØ±ÙŠØ³ÙŠØ§Ù† Ø¯ØºÙŠØ§ ÙˆØ³Ø¯ Ø§Ù„Ø¨Ù„Ø§ØµØ©. Ø§Ù„Ø¶Ùˆ Ù…Ø§ÙÙŠÙ‡Ø´ Ø§Ù„ØºÙ„Ø§Ø·.'
    },
    summary: 'L\'Ã©lectricitÃ© au fond demande une Ã©tanchÃ©itÃ© parfaite. L\'humiditÃ© transformÃ©e en conducteur est notre pire ennemi.',
    technology: [
      'Relais de protection numÃ©rique (SEPAM).',
      'CamÃ©ras thermographiques pour tableaux.',
      'CÃ¢bles armÃ©s haute rÃ©sistance.'
    ],
    laws: [
      'RÃ¨glement de Police des Mines.',
      'Norme NFC 15-100 (adaptÃ©e Maroc).',
      'Directives sÃ©curitÃ© HYDROMINES.'
    ],
    criticalRisks: [
      { title: 'Ã‰lectrocution', description: 'Contact direct avec un cÃ¢ble dÃ©nudÃ©.' },
      { title: 'Arc Ã©lectrique', description: 'BrÃ»lures graves et projection de mÃ©tal fondu.' },
      { title: 'Incendie', description: 'Surchauffe d\'un cÃ¢ble ou d\'un transformateur.' }
    ],
    goldenRules: [
      'Ne jamais manipuler de coffrets Ã©lectriques avec les mains mouillÃ©es.',
      'Signaler toute gaine de cÃ¢ble endommagÃ©e immÃ©diatement.',
      'Respecter les distances de sÃ©curitÃ© autour des postes de transformation.'
    ],
    didYouKnow: 'Les installations Ã©lectriques miniÃ¨res doivent respecter la norme NM 06.1.100 pour garantir l\'Ã©tanchÃ©itÃ© et la mise Ã  la terre.',
    legalBaseIds: ['L7'],
    quiz: [
      { question: 'Quel est l\'IP minimum conseillÃ© au fond (humiditÃ©) ?', options: ['IP20', 'IP65', 'IP44'], correctAnswer: 1 },
      { question: 'En cas d\'incendie Ã©lectrique, j\'utilise...', options: ['De l\'eau', 'Extincteur CO2/Poudre', 'Couverture'], correctAnswer: 1 },
      { question: 'La mise Ã  la terre sert Ã ...', options: ['Ã‰conomiser', 'ProtÃ©ger les personnes', 'Stabiliser'], correctAnswer: 1 },
      { question: 'Un cÃ¢ble "blessÃ©" prÃ©sente un risque de...', options: ['Fuite d\'eau', 'Ã‰lectrisation/Court-circuit', 'Rien'], correctAnswer: 1 },
      { question: 'Le diffÃ©rentiel coupe le courant en cas de...', options: ['Surcharge', 'Fuite Ã  la terre', 'Bruit'], correctAnswer: 1 },
      { question: 'Peut-on travailler sur un tableau sous tension sans habilitation ?', options: ['Oui', 'Non, jamais', 'Si on fait gaffe'], correctAnswer: 1 },
      { question: 'La couleur standard de la terre est...', options: ['Bleu', 'Vert/Jaune', 'Rouge'], correctAnswer: 1 },
      { question: 'Un arc Ã©lectrique peut atteindre quel degrÃ© ?', options: ['100Â°C', 'plus de 3000Â°C', '500Â°C'], correctAnswer: 1 },
      { question: 'Le transformateur au fond doit Ãªtre...', options: ['Ã€ l\'huile inflammable', 'Sec ou Ã  diÃ©lectrique ininflammable', 'En bois'], correctAnswer: 1 },
      { question: 'La distance de sÃ©curitÃ© prÃ¨s de la HT est de...', options: ['10cm', 'Selon tension et balisage', '1km'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET9',
    category: 'Urgences',
    title: 'PrÃ©vention Incendie et Chambres de Refuge',
    introduction: 'L\'incendie est le cauchemar du mineur. La fumÃ©e est plus mortelle que le feu, d\'oÃ¹ l\'importance des zones de repli.',
    fullSensitisation: {
      risks: [
        'Asphyxie par accumulation de CO aprÃ¨s un tir non ventilÃ©.',
        'Incendie d\'engin au garage bloquant l\'issue de secours.',
        'Panique collective lors d\'une coupure gÃ©nÃ©rale d\'air.',
        'Retard des secours par manque de communication.'
      ],
      prevention: [
        'EntraÃ®nement rÃ©gulier au port de l\'autosauveteur.',
        'Connaissance parfaite du chemin vers la chambre de refuge.',
        'Inspection hebdomadaire des Ã©quipements incendie.',
        'ZÃ©ro stockage de produits inflammables hors zone.'
      ],
      kpis: [
        { label: 'Temps refuge', value: '<5 min' },
        { label: 'Auto-sauv. vÃ©rifiÃ©s', value: '100%' },
        { label: 'Exos secours/an', value: '2' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - INCENDIE ET Ã‰VACUATION. \n\n1. ESPRIT DE SÃ‰CURITÃ‰ : La survie en mine dÃ©pend de la prÃ©paration calme. Chez HYDROMINES, nous nous entraÃ®nons pour que les rÃ©flexes sauvent des vies quand chaque seconde compte. \n\n2. LES RISQUES : Les fumÃ©es toxiques (CO) tuent plus vite que les flammes. L\'obscuritÃ© et la panique sont vos pires ennemis lors d\'une Ã©vacuation. \n\n3. PRÃ‰VENTION : RepÃ©rage quotidien de l\'autosauveteur et du chemin vers le refuge. Maintenance prÃ©ventive des systÃ¨mes anti-incendie sur les engins. \n\n4. EN CAS D\'EXPOSITION : En prÃ©sence de fumÃ©e : 1. Sortez l\'autosauveteur. 2. Enclenchez-le immÃ©diatement. 3. Rejoignez le refuge le plus proche sans courir. La panique tue, la mÃ©thode sauve.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¹Ø§ÙÙŠØ© ÙˆÙ„Ù€ Ø¥ÙŠÙØ§ÙƒÙˆØ§Ø³ÙŠÙˆÙ†. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ù†Ø¬Ø§Ø© ÙÙ€ Ù„Ù€ Ù…ÙŠÙ†Ø© Ù‡ÙŠ Ù†ÙƒÙˆÙ†Ùˆ ÙˆØ§Ø¬Ø¯ÙŠÙ†. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ÙƒÙ†ØªØ±ÙŠÙ†ÙŠÙˆ Ø¨Ø§Ø´ Ù†ÙƒÙˆÙ†Ùˆ Ø³Ø§Ù„Ù…ÙŠÙ† ÙÙ€ Ø§Ù„ÙˆÙ‚Øª Ø§Ù„ØµØ¹ÙŠØ¨. \n\n2. Ø§Ù„Ø®Ø·Ø±: Ø§Ù„Ø¯Ø®Ø§Ù† Ø§Ù„Ø³Ø§Ù… CO ÙƒÙŠÙ‚ØªÙ„ ÙƒØ«Ø± Ù…Ù† Ø§Ù„Ø¹Ø§ÙÙŠØ©. Ø§Ù„Ø®Ù„Ø§ Ùˆ Ù„Ù€ Ø¨Ø§Ù†ÙŠÙŠÙƒ Ù‡ÙŠ Ø§Ù„Ø¹Ø¯Ùˆ Ø§Ù„Ù„ÙˆÙ„. \n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø´ÙˆÙ ÙƒÙ„ Ù†Ù‡Ø§Ø± ÙÙŠÙ† ÙƒØ§ÙŠÙ† Ù„Ø¢Ø·ÙˆØ³ÙˆÙÙŠØªÙˆØ± ÙˆØ·Ø±ÙŠÙ‚ Ø¯ Ù„Ù€ Ø±ÙŠÙÙˆØ¬. ØªØ´ÙŠÙƒÙŠ Ù„Ø¢Ù†ØªÙŠ-Ø¥ÙŠÙ†Ø³ÙˆÙ†Ø¯ÙŠ Ø¯ Ù„Ù€ Ù„Ù…Ø§Ø´ÙŠÙ†Ø§Øª. \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ ÙƒØ§ÙŠÙ† Ø§Ù„Ø¯Ø®Ø§Ù†: 1. Ø¬Ø¨Ø¯ Ù„Ø¢Ø·ÙˆØ³ÙˆÙÙŠØªÙˆØ±. 2. Ø±ÙƒØ¨Ùˆ Ø¯ØºÙŠØ§. 3. Ù…Ø´ÙŠ Ù„Ù€ Ù„Ù€ Ø±ÙŠÙÙˆØ¬ Ø¨Ù„Ø§ Ù…Ø§ ØªØ¬Ø±ÙŠ. Ù„Ù€ Ø¨Ø§Ù†ÙŠÙŠÙƒ ÙƒØªÙ‚ØªÙ„ØŒ Ø§Ù„Ù†Ø¸Ø§Ù… ÙƒÙŠØ¹ØªÙ‚.'
    },
    summary: 'Le feu dÃ©vore l\'oxygÃ¨ne. La chambre de refuge est votre bastion de survie en attendant les secours.',
    technology: [
      'Autosauveteurs chimiques Ã  oxygÃ¨ne (Oxybox).',
      'Chambres de refuge pressurisÃ©es autonomes.',
      'SystÃ¨mes de dÃ©tection linÃ©aire par fibre optique.'
    ],
    laws: [
      'ArrÃªtÃ© 1512-14.',
      'RÃ¨glement de Police des Mines.',
      'Protocoles GRS (Global Rescue System).'
    ],
    criticalRisks: [
      { title: 'Asphyxie par les fumÃ©es', description: 'Propagation rapide dans les travaux.' },
      { title: 'Emprisonnement', description: 'Issues de secours bloquÃ©es par le feu.' },
      { title: 'Explosion thermique', description: 'Chauffage de pneus ou rÃ©servoirs.' }
    ],
    goldenRules: [
      'ConnaÃ®tre le chemin vers la chambre de refuge la plus proche.',
      'Savoir utiliser les autosauveteurs (Self-Rescuers).',
      'Signaler tout dÃ©but d\'incendie ou fuite d\'huile sur engin chaud.'
    ],
    didYouKnow: 'L\'ArrÃªtÃ© 1512-14 impose des plans de secours actualisÃ©s et des exercices d\'Ã©vacuation rÃ©guliers au Maroc.',
    legalBaseIds: ['L5'],
    quiz: [
      { question: 'PremiÃ¨re action en cas de fumÃ©e suspecte ?', options: ['Continuer', 'Mettre autosauveteur et Ã©vacuer', 'Chercher source'], correctAnswer: 1 },
      { question: 'Une chambre de refuge est Ã©quipÃ©e de...', options: ['Air, eau, vivres', 'Chaises seulement', 'TV'], correctAnswer: 0 },
      { question: 'L\'autosauveteur fournit...', options: ['Filtration externe', 'OxygÃ¨ne/filtration limitÃ©e', 'Protection chaleur'], correctAnswer: 1 },
      { question: 'Le feu de pneu s\'Ã©teint avec...', options: ['Un peu d\'eau', 'Ã‰normÃ©ment d\'eau/Refroidissement long', 'Rien'], correctAnswer: 1 },
      { question: 'Le systÃ¨me "Ansul" sur engin est...', options: ['Une radio', 'SystÃ¨me fixe d\'extinction incendie', 'Une clim'], correctAnswer: 1 },
      { question: 'Combien d\'autosauveteurs par personne ?', options: ['Un seul en Ã©tat', 'Deux', 'ZÃ©ro'], correctAnswer: 0 },
      { question: 'En entrant dans un refuge, je dois...', options: ['Ouvrir la porte souvent', 'Fermer hermÃ©tiquement et activer l\'air', 'Dormir'], correctAnswer: 1 },
      { question: 'Le CO est plus lÃ©ger ou lourd que l\'air ?', options: ['Plus lÃ©ger (monte)', 'Idem', 'Plus lourd'], correctAnswer: 0 },
      { question: 'La durÃ©e d\'un autosauveteur est d\'environ...', options: ['5 min', '30 Ã  60 min (selon effort)', 'Tout le weekend'], correctAnswer: 1 },
      { question: 'Le point de ralliement est indiquÃ© par...', options: ['Plaques vertes phosphorescentes', 'Rien', 'Un cri'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET10',
    category: 'GÃ©otechnique',
    title: 'Travaux en Puits et CheminÃ©es',
    introduction: 'Les travaux verticaux prÃ©sentent des risques de chutes de hauteur et de chute d\'objets accrus.',
    fullSensitisation: {
      risks: [
        'Chute mortelle dans une cheminÃ©e de retour d\'air.',
        'Chute d\'objets lors du montage de la cheminÃ©e 9mÂ².',
        'Rupture de cÃ¢ble sur le treuil de service.',
        'Anoxie en fond de puits par manque d\'aÃ©rage secondaire.'
      ],
      prevention: [
        'Port du harnais avec double ancrage certifiÃ©.',
        'Balisage physique strict en bas des cheminÃ©es.',
        'Communication radio bidirectionnelle permanente.',
        'Inspection quotidienne des signaux et cÃ¢bles.'
      ],
      kpis: [
        { label: 'Audits harnais OK', value: '100%' },
        { label: 'Ancrages testÃ©s', value: 'Hebdo' },
        { label: 'Incidents vide', value: '0' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - TRAVAUX EN PUITS ET CHEMINÃ‰ES\n\n1. ESPRIT DE SÃ‰CURITÃ‰ : Chez HYDROMINES, la verticalitÃ© de nos travaux nous impose de ne faire aucun compromis avec le vide. Un harnais n\'est pas un accessoire, c\'est ce qui vous relie Ã  la vie.\n\n2. LES RISQUES : Travailler dans les puits ou les cheminÃ©es de retour d\'air comporte deux risques majeurs de dÃ©cÃ¨s : la chute mortelle de hauteur d\'un travailleur et la chute d\'objets percutant Ã  grande vitesse les collÃ¨gues en bas de la cheminÃ©e.\n\n3. PRÃ‰VENTION : Le port du harnais avec double ancrage certifiÃ© est obligatoire. Balisez systÃ©matiquement et de maniÃ¨re physique la zone d\'exclusion au pied de la cheminÃ©e en cours d\'activitÃ©. Utilisez toujours des lignes de vie de sÃ©curitÃ©.\n\n4. EN CAS D\'EXPOSITION : Si vous constatez la chute d\'un collÃ¨gue retenu par son harnais ou la rupture d\'un Ã©quipement vertical, suspendez immÃ©diatement les travaux, n\'improvisez aucun sauvetage et dÃ©clenchez l\'alerte treuilliste et PC Secours.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø®Ø¯Ù…Ø© ÙÙ€ Ù„Ø¨ÙŠØ§Ø± ÙˆØ§Ù„Ø®Ù„Ø§. \n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: Ø§Ù„Ø®Ù„Ø§ Ù…Ø§ÙÙŠÙ‡Ø´ Ø§Ù„ØºÙ„Ø§Ø·. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ÙƒÙ†ÙƒÙˆÙ†Ùˆ Ù…Ø±Ø¨ÙˆØ·ÙŠÙ† ÙˆÙ…Ø­Ù…ÙŠÙŠÙ† Ù„Ø£Ù† ÙƒÙ„ Ø±ÙˆØ­ ØºØ§Ù„ÙŠØ© Ø¹Ù„ÙŠÙ†Ø§ ÙÙ€ Ù„Ù…Ù†Ø§Ø¬Ù… Ø¯ÙŠØ§Ù„Ù†Ø§. \n\n2. Ø§Ù„Ø®Ø·Ø±: ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙÙ€ Ù„Ø¨ÙŠØ± ÙˆÙ„Ø§ Ø§Ù„Ø­Ø¬Ø± Ù„ÙŠ ÙƒÙŠØ·ÙŠØ­ Ø¹Ù„Ù‰ Ø§Ù„Ø®Ø¯Ø§Ù…Ø© Ù„ØªØ­Øª. Ø§Ù„ÙƒØ§Ø¨Ù„ Ø¯ Ù„Ù’ØªÙ’Ø±ÙˆÙŠ (treuil) ÙŠÙ‚Ø¯Ø± ÙŠØªÙ‚Ø·Ø¹ ÙˆÙŠÙˆÙ‚Ø¹ Ù…Ø§ Ù„Ø§ ÙŠØ­Ù…Ø¯ Ø¹Ù‚Ø¨Ø§Ù‡. \n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ù„Ù’Ù‡ÙŽØ±Ù’Ù†ÙÙŠ (harnais) Ø¶Ø±ÙˆØ±ÙŠ ÙŠÙƒÙˆÙ† Ù…Ø²ÙŠØ± ÙˆÙ…Ø£Ù†ÙƒØ±ÙŠ Ù…Ø²ÙŠØ§Ù†. Ø§Ù„Ø¨Ø§Ù„ÙŠØ²Ø§Ø¬ Ù„ØªØ­Øª Ø¶Ø±ÙˆØ±ÙŠ ÙŠÙƒÙˆÙ† Ù…Ù‚Ø§Ø¯ Ø¨Ø§Ø´ Ø­ØªÙ‰ ÙˆØ§Ø­Ø¯ Ù…Ø§ÙŠÙ‚Ø±Ø¨ Ù„ÙØ²ÙÙˆÙ† Ø¯ Ø§Ù„Ø®Ø·Ø±. \n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ù‰ Ø´ÙØªÙŠ Ø´ÙŠ ÙƒØ§Ø¨Ù„ Ø¹ÙŠØ§Ù† ÙˆÙ„Ø§ Ù…Ø³Ù…Ø¹ØªÙŠØ´ Ø§Ù„Ø´ÙˆÙÙˆØ± Ø¯ Ù„Ù’ØªÙ’Ø±ÙˆÙŠØŒ ÙˆÙ‚Ù ÙƒÙ„Ø´ÙŠ! Ù…Ø§ Ø±Ø§Ø¨Ø·Ø´ Ø±Ø§Ø³ÙƒØŒ Ù…Ø§ Ø±Ø§ÙƒØ´ Ø®Ø¯Ø§Ù…. Ø±Ø¨Ø· Ø±Ø§Ø³Ùƒ ØªØ¹ÙŠØ´ Ø³Ø§Ù„Ù….'
    },
    summary: 'Le vide ne pardonne pas. Chaque geste en puits doit Ãªtre sÃ©curisÃ© par un double ancrage et une communication parfaite avec le treuilliste.',
    technology: [
      'Treuils Ã  commande numÃ©rique sÃ©curisÃ©e.',
      'CÃ¢bles en acier galvanisÃ© haute rÃ©sistance avec contrÃ´le magnÃ©tographique.',
      'Dispositifs antichute (Stop-chute) Ã  rappel automatique.'
    ],
    laws: [
      'RÃ¨glement de Police des Mines (Chapitre Puits).',
      'NM ISO 10333 (Ã‰quipements antichute).',
      'Directives VGP Treuils Maroc.'
    ],
    criticalRisks: [
      { title: 'Chute de personne', description: 'Accident gravissime dans le vide.' },
      { title: 'Chute d\'objets', description: 'Effet de "balle de fusil" en bas du puits.' },
      { title: 'DÃ©faillance treuil', description: 'Perte de contrÃ´le de la cage ou du skip.' }
    ],
    goldenRules: [
      'Harnais de sÃ©curitÃ© attachÃ© Ã  un point d\'ancrage certifiÃ©.',
      'Porter une jugulaire sur son casque lors des travaux verticaux.',
      'Zone d\'exclusion balisÃ©e en bas de la cheminÃ©e.'
    ],
    didYouKnow: 'La signalisation entre le prÃ©posÃ© aux signaux et le machiniste du treuil est codifiÃ©e et obligatoire (cloches ou signaux lumineux).',
    legalBaseIds: ['L2'],
    quiz: [
      { question: 'Quelle est la protection maximale contre les chutes d\'objets en puits ?', options: ['Un chapeau de fer', 'Balisage et fermeture des accÃ¨s infÃ©rieurs lors des travaux', 'Crier fort'], correctAnswer: 1 },
      { question: 'Ã€ partir de quelle hauteur le harnais est-il obligatoire en mine ?', options: ['10m', '2m (ou risque de chute dans le vide)', '5m'], correctAnswer: 1 },
      { question: 'Le "parachute" d\'une cage sert Ã ...', options: ['Voler', 'ArrÃªter la cage en cas de rupture de cÃ¢ble', 'Faire joli'], correctAnswer: 1 },
      { question: 'Un cÃ¢ble de treuil doit Ãªtre inspectÃ©...', options: ['Une fois par an', 'Chaque jour (Visuel) et hebdo (DÃ©taillÃ©)', 'Jamais'], correctAnswer: 1 },
      { question: 'La communication avec le treuilliste se fait par...', options: ['Signaux sonores/lumineux codifiÃ©s', 'Sifflement', 'Gestes'], correctAnswer: 0 },
      { question: 'OÃ¹ ancre-t-on son harnais ?', options: ['Sur un tuyau', 'Sur un point d\'ancrage certifiÃ©', 'Sur son collÃ¨gue'], correctAnswer: 1 },
      { question: 'La "jugulaire" sert Ã ...', options: ['Tenir chaud', 'Garder le casque sur la tÃªte en cas de chute', 'Rien'], correctAnswer: 1 },
      { question: 'Avant d\'entrer en fond de puits, on vÃ©rifie...', options: ['La tÂ°', 'L\'aÃ©rage (gaz)', 'Si il y a du rÃ©seau'], correctAnswer: 1 },
      { question: 'Un objet qui tombe de 100m de haut...', options: ['Devient inoffensif', 'Acquiert une Ã©nergie mortelle', 'Flotte'], correctAnswer: 1 },
      { question: 'Le prÃ©posÃ© aux signaux est...', options: ['Le chef de mine', 'Une personne dÃ©signÃ©e et formÃ©e', 'Le chauffeur de bus'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET11',
    category: 'Maintenance',
    title: 'VGP et Maintenance des Ã‰quipements Critiques',
    introduction: 'Une machine mal entretenue est un accident qui attend son heure. Les VGP assurent l\'intÃ©gritÃ© des fonctions de sÃ©curitÃ©.',
    fullSensitisation: {
      risks: [
        'Rupture de flexible sur le ST7 (Huile Ã  200 bars).',
        'DÃ©faillance des freins sur le ST2G en rampe.',
        'Incendie moteur par accumulation de poussiÃ¨res de silice.',
        'InstabilitÃ© de la machine lors d\'un levage au garage.'
      ],
      prevention: [
        'VÃ©rification journaliÃ¨re des niveaux et des fuites.',
        'Remplacement prÃ©ventif des flexibles selon les heures.',
        'Nettoyage haute pression obligatoire chaque semaine.',
        'Calage sÃ©curisÃ© par chandelles certifiÃ©es uniquement.'
      ],
      kpis: [
        { label: 'Dispo ST2D/G/7', value: '92%' },
        { label: 'Check-lists faites', value: '100%' },
        { label: 'Flexibles changÃ©s', value: '25/mois' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - VGP ET FIABILITÃ‰ DES ENGINS\n\n1. ESPRIT DE SÃ‰CURITÃ‰ : Chez HYDROMINES, la fiabilitÃ© de nos machines est le premier rempart pour notre sÃ©curitÃ©. Un Ã©quipement bien entretenu est le signe d\'un mineur professionnel qui respecte sa vie et celle des autres.\n\n2. LES RISQUES : Travailler avec des engins comme le ST7 ou le ST2D comporte des risques critiques : la rupture de flexibles hydrauliques sous haute pression (200 bars), la dÃ©faillance des freins en rampe ou l\'incendie moteur par fuite d\'huile.\n\n3. PRÃ‰VENTION : RÃ©alisez scrupuleusement la check-list "Prise de Poste" chaque matin. Toute fuite ou anomalie doit Ãªtre signalÃ©e immÃ©diatement au garage. Utilisez toujours des chandelles certifiÃ©es lors des interventions mÃ©caniques de calage.\n\n4. EN CAS D\'EXPOSITION : Si un flexible hydraulique Ã©clate ou qu\'une alarme rouge moteur s\'allume, arrÃªtez immÃ©diatement l\'engin, coupez le contact, Ã©vacuez la cabine et barrez la zone. Ne tentez jamais de boucher une fuite sous pression avec vos mains.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„ØµÙŠØ§Ù†Ø© Ø§Ù„ÙˆÙ‚Ø§Ø¦ÙŠØ© ÙˆØ§Ù„Ø¢Ù„ÙŠØ§Øª Ø§Ù„ÙƒØ±ÙŠØªÙŠÙƒ\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ù„Ù€ Ù…ÙƒØ§ÙŠÙ† Ù„ÙŠ Ù…Ù‚Ø§Ø¯ÙŠÙ† Ù‡ÙˆÙ…Ø§ Ø§Ù„Ø³Ø§Ø³ Ø¯ Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ø¯ÙŠØ§Ù„Ù†Ø§. Ø§Ù„ØµÙŠØ§Ù†Ø© Ø¯ Ù„Ù€ Ù…Ø§ØªÙŠØ±ÙŠÙ„ ÙƒØªØ®Ù„ÙŠÙ†Ø§ Ù†Ø®Ø¯Ù…Ùˆ ÙˆØ­Ù†Ø§ Ù‡Ø§Ù†ÙŠÙŠÙ† ÙˆÙ†ÙˆÙ„ÙŠÙˆ Ù„Ù€ Ø¯ÙŠÙˆØ±Ù†Ø§ Ø³Ø§Ù„Ù…ÙŠÙŠÙ†.\n\n2. Ø§Ù„Ø®Ø·Ø±: Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø© Ø¥Ù„Ø§ Ù…Ø§ Ù…Ù‚Ø§Ø¯Ø§Ø´ ÙŠÙ‚Ø¯Ø± ÙŠØªÙ‚Ø·Ø¹ Ø´ÙŠ ÙÙ„ÙŠÙƒØ³ÙŠØ¨Ù„ Ø¯ Ø§Ù„Ø²ÙŠØª Ø¨Ù€ Ø¨Ø±ÙŠØ³ÙŠÙˆÙ† Ø·Ø§Ù„Ø¹Ø© Ø¨Ø²Ø§Ù (ÙŠØ¯ÙŠØ± Ø¬Ø±ÙˆØ­ ØµØ¹ÙŠØ¨Ø© ÙˆØ§Ù„ÙØªÙ‚)ØŒ ÙˆÙ„Ø§ ÙŠØªÙ‚Ø·Ø¹Ùˆ Ù„Ù€ ÙØ±Ø§Ù† ÙÙ€ Ø§Ù„Ø·Ù„Ø¹Ø© ÙˆÙ„Ø§ ØªØ´Ø¹Ù„ Ø§Ù„Ø¹Ø§ÙÙŠØ© ÙÙ€ Ø§Ù„Ù…ÙˆØªÙˆØ±.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø¯ÙŠØ± ØªØ´ÙŠÙƒ-Ù„ÙŠØ³Øª Ø¯ Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø© Ø¯ÙŠØ§Ù„Ùƒ ÙƒÙ„ ØµØ¨Ø§Ø­ Ø¨Ù„Ø§ Ø¹Ø¬Ø². Ø£ÙŠ ÙÙˆÙŠØª ÙˆÙ„Ø§ Ù…Ø´ÙƒÙ„ØŒ Ø¹Ù„Ù… Ø§Ù„Ù…ÙŠÙƒØ§Ù†ÙŠØ³ÙŠØ§Ù† ÙÙ€ Ù„Ù€ Ø¨Ù„Ø§ØµØ©. Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø© Ø®Ø§Øµ ØªÙ€ ÙƒØ§Ù„Ù‘Ø§ Ø¨Ù€ Ø´Ø§Ù†Ø¯ÙŠÙ„ Ù…Ø¹ØªÙ…Ø¯ÙŠÙ† Ù‚Ø¨Ù„ Ø§Ù„Ø®Ø¯Ù…Ø©.\n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ø§ ØªÙØ±ÙƒØ¹ Ø´ÙŠ ÙÙ„ÙŠÙƒØ³ÙŠØ¨Ù„ ÙˆÙ„Ø§ Ø´Ø¹Ù„ Ø¶Ùˆ ÙƒØ­Ù„ ÙÙ€ Ø§Ù„Ø·Ø§Ø¨Ù„ÙˆØŒ Ø³ÙƒØª Ø§Ù„Ø·ÙˆÙ…ÙˆØ¨ÙŠÙ„ Ø¯ÙŠØ±ÙŠÙƒØªØŒ Ø§Ø®Ø±Ø¬ ÙˆØ³Ø¯ Ø§Ù„Ø¨Ù„Ø§ØµØ©. Ù…Ø§ØªÙ‚ÙŠØ³Ø´ Ø§Ù„Ø²ÙŠØª Ù„ÙŠ Ù…Ø´Ù†ÙˆÙ‚Ø© Ø¨Ù€ ÙŠØ¯ÙŠÙƒ Ø¨Ù€ Ø§Ù„Ù…Ø±Ø©.'
    },
    summary: 'La sÃ©curitÃ© commence Ã  l\'atelier. Un engin fiable est le premier outil de prÃ©vention.',
    technology: [
      'Capteurs de diagnostic embarquÃ©s (CANbus).',
      'SystÃ¨mes de graissage centralisÃ©.',
      'Analyses d\'huile prÃ©dictives.'
    ],
    laws: [
      'Dahir sur les appareils Ã  pression.',
      'Directives constructeur (Sandvik/Epiroc).',
      'RÃ¨glement de Police des Mines.'
    ],
    criticalRisks: [
      { title: 'Rupture mÃ©canique', description: 'VÃ©rins, flexibles ou articulations dÃ©faillants.' },
      { title: 'Incendie machine', description: 'Court-circuit ou fuite d\'huile sur point chaud.' },
      { title: 'Ã‰crasement en atelier', description: 'InstabilitÃ© de la machine lors du levage.' }
    ],
    goldenRules: [
      'Ne jamais intervenir sur une machine en marche ou sous pression.',
      'Utiliser exclusivement des chandelles certifiÃ©es pour le calage.',
      'RÃ©aliser la check-list "Prise de Poste" scrupuleusement.'
    ],
    didYouKnow: 'Au Maroc, les appareils de levage et les compresseurs doivent subir une inspection officielle par un organisme agrÃ©Ã© tous les ans.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Que signifie VGP ?', options: ['Vitesse Grande PrÃ©cision', 'VÃ©rification GÃ©nÃ©rale PÃ©riodique', 'Volume Gaz Pur'], correctAnswer: 1 },
      { question: 'Avant d\'ouvrir un circuit hydraulique, on doit...', options: ['Casser le flexible', 'LibÃ©rer la pression rÃ©siduelle', 'Arroser'], correctAnswer: 1 },
      { question: 'Le calage d\'un engin se fait avec...', options: ['Des briques', 'Des chandelles/cales certifiÃ©es', 'Rien'], correctAnswer: 1 },
      { question: 'La fuite d\'huile sur un moteur chaud risque...', options: ['Le feu', 'Rien', 'De lubrifier'], correctAnswer: 0 },
      { question: 'Un flexible hydraulique doit Ãªtre changÃ© si...', options: ['Il est sale', 'Tresse mÃ©tallique apparente ou hernie', 'Jamais'], correctAnswer: 1 },
      { question: 'Une check-list prise de poste sert Ã ...', options: ['Perdre du temps', 'DÃ©tecter les anomalies avant usage', 'Faire joli'], correctAnswer: 1 },
      { question: 'Les freins d\'un LHD sont testÃ©s...', options: ['Chaque mois', 'Au dÃ©but de chaque poste', 'Quand Ã§a glisse'], correctAnswer: 1 },
      { question: 'L\'azote dans un accumulateur est...', options: ['Inoffensif', 'Sous pression dangereuse', 'Liquide'], correctAnswer: 1 },
      { question: 'La VGP des engins de levage est...', options: ['Optionnelle', 'Obligatoire par la loi', 'Pour le fun'], correctAnswer: 1 },
      { question: 'Un pneu brÃ»lant peut exploser aprÃ¨s...', options: ['2 secondes', 'Plusieurs heures (effet retardÃ©)', 'Midi'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET12',
    category: 'OpÃ©rations',
    title: 'Gestion des Eaux et Exhaure',
    introduction: 'La gestion des eaux dâ€™exhaure et des pompages au fond Ã©vite les inondations de chantier et sÃ©curise lâ€™environnement minier.',
    fullSensitisation: {
      risks: [
        'Inondation brutale des chantiers d\'extraction Ã  Koudiat Aicha.',
        'DÃ©stabilisation des parements par les eaux de ruissellement.',
        'Pollution accidentelle par hydrocarbures dans les rigoles.',
        'Court-circuit sur les installations de pompage au fond.'
      ],
      prevention: [
        'Forages pilotes systÃ©matiques avant chaque avancÃ©e au front.',
        'Maintenance rigoureuse des pompes d\'exhaure principales.',
        'Curage hebdomadaire des rigoles et des puisards.',
        'Traitement des eaux par sÃ©parateurs avant rejet.'
      ],
      kpis: [
        { label: 'Pompes secours OK', value: '100%' },
        { label: 'DÃ©bit exhaure', value: 'Stable' },
        { label: 'Zones sÃ¨ches', value: '+80%' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - GESTION DES EAUX ET EXHAURE\n\n1. ESPRIT DE SÃ‰CURITÃ‰ : Chez HYDROMINES, nous maÃ®trisons notre environnement de fond de mine. L\'eau ne doit jamais dicter nos conditions de travail, c\'est Ã  nous de rÃ©gulateur son flux pour assurer la stabilitÃ© de nos galeries.\n\n2. LES RISQUES : L\'eau souterraine Ã  Oumejrane ou Koudia peut causer des inondations brutales de chantiers par rupture de poches de faille, la dÃ©stabilisation des parements par les eaux de ruissellement et l\'Ã©lectrocution par contact avec les cÃ¢bles au sol.\n\n3. PRÃ‰VENTION : RÃ©alisez systÃ©matiquement des forages pilotes de reconnaissance avant toute avancÃ©e au front en zone inconnue. Assurez le curage rÃ©gulier des rigoles d\'Ã©vacuation et maintenez les pompes d\'exhaure libres de boues et de dÃ©bris.\n\n4. EN CAS D\'EXPOSITION : Si vous constatez une venue d\'eau anormale, une hausse rapide du niveau du puisard ou un suintement important Ã  travers un pare-balles, Ã©vacuez immÃ©diatement la zone et donnez l\'alerte au responsable de site.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - ØªØ¯Ø¨ÙŠØ± Ø§Ù„Ù…ÙŠØ§Ù‡ ÙˆØ¶Ø® Ø§Ù„Ù…ÙŠØ§Ù‡ Ù…Ù† Ø§Ù„Ù‚Ø¹Ø±\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø­Ù†Ø§ ÙƒÙ†Ø­ÙƒÙ…Ùˆ ÙÙ€ Ù„Ù€ Ù…ÙŠÙ†Ø© ÙˆÙ…Ø§Ø´ÙŠ Ù„Ù€ Ù…Ø§ Ù„ÙŠ ÙƒÙŠØªØ­ÙƒÙ… ÙÙŠÙ†Ø§. Ø®Ø§Øµ Ù„Ù€ ØºØ§Ù„ÙŠØ±ÙŠØ§Øª ÙŠÙƒÙˆÙ†Ùˆ Ù†Ø§Ø´ÙÙŠÙ† ÙˆÙ…Ù‚Ø§Ø¯ÙŠÙ† Ø¨Ø§Ø´ Ù†Ø®Ø¯Ù…Ùˆ Ø³Ø§Ù„Ù…ÙŠÙ† ÙˆØ¨Ù„Ø§ Ù…Ø´Ø§ÙƒÙ„.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ù„Ù€ Ù…Ø§ Ù„ÙŠ ÙƒÙŠØªØ¬Ù…Ø¹ ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† ÙŠÙ‚Ø¯Ø± ÙŠØ¯ÙŠØ± ØºØ±Ù‚ ÙƒØ¨ÙŠØ± ÙÙ€ Ù„Ù€ ØºØ§Ù„ÙŠØ±ÙŠØŒ ÙˆÙ„Ø§ ÙŠØ·ÙŠØ­ Ø§Ù„Ø­Ø¬Ø± Ø¯ Ø§Ù„Ø¬Ù†Ø§Ø¨ Ø¨Ø³Ø¨Ø¨ Ø§Ù„Ø³Ø®ÙˆÙ†ÙŠØ©ØŒ ÙˆÙŠÙ‚Ø¯Ø± ÙŠØ¯ÙŠØ± Ø³ÙˆØ±Øª-Ø³ÙŠØ±ÙƒÙˆÙŠ ÙÙ€ Ø§Ù„Ø¶Ùˆ Ù…Ø¹ Ø§Ù„Ø³Ù„ÙˆÙƒØ© Ø¯ Ø§Ù„Ø£Ø±Ø¶.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© (L-WI7TAYA): Ø¯ÙŠØ± Ù„Ù€ ÙÙˆØ±Ø§Ø¬ Ø¨ÙŠÙ„ÙˆØª (forage pilote) Ø¯ÙŠÙ…Ø§ Ù‚Ø¨Ù„ Ù…Ø§ ØªØ²ÙŠØ¯ Ù„Ù€ Ù‚Ø¯Ø§Ù… ÙÙ€ Ù„Ù€ Ù‚Ù† Ø§Ù„Ù…Ø¬Ù‡ÙˆÙ„. Ù†Ù‚ÙŠ Ø§Ù„Ø³ÙˆØ§Ù‚ÙŠ Ø¯ Ù„Ù€ Ù…Ø§ Ø¨Ø§Ø´ ÙŠÙ…Ø´ÙŠ Ù„Ù€ Ù…Ø§ Ù„Ù€ Ù„Ø¨ÙŠØ§Ø± Ø¯ Ù„Ù€ Ù…Ø¶Ø®Ø§Øª Ø¯ Ø§Ù„Ø®ÙˆØ§.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ Ø´ÙØªÙŠ Ù„Ù€ Ù…Ø§ ÙƒÙŠØ²ÙŠØ¯ Ø¨Ù€ Ø§Ù„Ø¬Ù‡Ø¯ØŒ ÙˆÙ„Ø§ Ø§Ù„Ø¬Ù†Ø§Ø¨ ÙƒÙŠØ³ÙŠÙ„Ùˆ Ø¨Ù€ Ø§Ù„Ù…Ø§ Ø¨Ø²Ø§ÙØŒ Ø­Ø¨Ø³ ÙÙˆØ±Ø§Ù‹ØŒ Ø§Ø®Ø±Ø¬ ÙˆØ¹Ù„Ù… Ø´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª Ø¨Ø§Ø´ ÙŠØ¯ÙŠØ± Ù„Ù€ Ø±ÙŠØ¬Ù†Ø³ Ø¯ØºÙŠØ§.'
    },
    summary: 'L\'eau ne doit jamais rester stagnante. Un circuit d\'exhaure efficace est garant de la stabilitÃ© du terrain.',
    technology: [
      'Pompes centrifuges haute pression rÃ©sistantes Ã  l\'abrasion.',
      'Sondes de niveau ultrasoniques.',
      'UnitÃ©s de traitement d\'eau modulaires (WTP).'
    ],
    laws: [
      'Loi 33-13 sur les mines.',
      'Normes environnementales marocaines sur les rejets.',
      'Directives "Eau" HYDROMINE.'
    ],
    criticalRisks: [
      { title: 'Inondation brutale', description: 'Perce d\'une poche d\'eau ancienne.' },
      { title: 'Glissement de terrain', description: 'Saturation d\'une zone de faille.' },
      { title: 'Pollution des eaux', description: 'Rejet d\'eaux acides ou chargÃ©es en hydrocarbures.' }
    ],
    goldenRules: [
      'RÃ©aliser des forages de reconnaissance (forage pilote) en zone inconnue.',
      'Assurer le curage rÃ©gulier des rigoles et des puisards.',
      'Maintenir les pompes de secours en Ã©tat de marche.'
    ],
    didYouKnow: 'Les mines marocaines utilisent souvent des systÃ¨mes de dÃ©cantation pour rejeter des eaux propres dans le milieu naturel conforme aux normes.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Pourquoi forer un trou pilote devant une avancÃ©e suspecte ?', options: ['Tester duretÃ©', 'DÃ©tecter poche d\'eau pressurisÃ©e', 'Fun'], correctAnswer: 1 },
      { question: 'Le pH des eaux d\'exhaure doit Ãªtre...', options: ['Basique', 'Acide', 'Conforme aux normes'], correctAnswer: 2 },
      { question: 'Les canalisations d\'eau au fond doivent...', options: ['ÃŠtre partout', 'Suspendues/EnterrÃ©es proprement', 'Rouges'], correctAnswer: 1 },
      { question: 'Inondation brutale est risquÃ©e aprÃ¨s...', options: ['Un tir au front', 'Le repas', 'Rien'], correctAnswer: 0 },
      { question: 'Le puisard sert Ã ...', options: ['Boire', 'Collecter les eaux avant pompage', 'Dormir'], correctAnswer: 1 },
      { question: 'L\'eau acide peut...', options: ['ÃŠtre bue', 'Corroder le soutÃ¨nement et les engins', 'Nettoyer'], correctAnswer: 1 },
      { question: 'Pour arrÃªter une inondation mineure, on utilise...', options: ['Ã‰teignoir', 'Pompe de puisage', 'Un seau'], correctAnswer: 1 },
      { question: 'Le sÃ©parateur d\'hydrocarbures sert Ã ...', options: ['Polluer', 'Retenir les huiles et graisses', 'Produire d\'essence'], correctAnswer: 1 },
      { question: 'L\'eau en mine est extraite par...', options: ['Le circuit d\'exhaure', 'Des camions', 'Respiration'], correctAnswer: 0 },
      { question: 'Une rigole bouchÃ©e provoque...', options: ['Un air pur', 'Une dÃ©gradation des pistes de circulation', 'Plus de minerai'], correctAnswer: 1 }
    ]
  },
  {
    id: 'ET13',
    category: 'OpÃ©rations',
    title: 'Manutention Manuelle et MÃ©canique (Levage)',
    introduction: 'Les blessures au dos sont les plus frÃ©quentes. Le levage mÃ©canique mal dirigÃ© peut Ãªtre fatal.',
    fullSensitisation: {
      risks: [
        'LÃ©sions dorsales lors du dÃ©placement des pompes ou Split 1.7m.',
        'Chute de piÃ¨ces lors de la maintenance des engins ST7.',
        'Ã‰crasement des pieds par des blocs ou du matÃ©riel au sol.',
        'Accidents de levage lors du montage des ventilateurs.'
      ],
      prevention: [
        'Utilisation du levage mÃ©canique pour toute charge > 25kg.',
        'Inspection obligatoire des Ã©lingues et manilles.',
        'Interdiction absolue de circuler sous une charge mobile.',
        'Port des chaussures de sÃ©curitÃ© Ã  embout renforcÃ©.'
      ],
      kpis: [
        { label: 'Aides levage dispo', value: '100%' },
        { label: 'Accidents manut.', value: '0' },
        { label: 'EPI levage vÃ©rifiÃ©s', value: '100%' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - MANUTENTION ET LEVAGE\n\n1. ESPRIT DE SÃ‰CURITÃ‰ : Votre corps est votre outil de travail, prÃ©servez-le comme votre bien le plus prÃ©cieux. Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, la force sans la technique n\'est que fatigue et blessure.\n\n2. LES RISQUES : Hernies discales, Ã©crasement des pieds par chute de piÃ¨ces ou rupture d\'Ã©lingue lors d\'un levage mÃ©canique.\n\n3. PRÃ‰VENTION : Dos droit, jambes flÃ©chies pour les charges < 25kg. Au-delÃ , c\'est levage mÃ©canique obligatoire. Port constant des EPI (chaussures, gants).\n\n4. EN CAS D\'EXPOSITION : Si une charge oscille ou si une Ã©lingue semble blessÃ©e, arrÃªtez tout ! N\'essayez jamais de retenir une charge qui bascule avec vos mains.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ù„Ù…Ø§Ù†ÙˆØªÙŠÙ†ØµÙŠÙˆÙ† ÙˆÙ„Ù€ Ù„ÙŠÙØ§Ø¬\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): Ø§Ù„Ø¬Ø³Ø¯ Ø¯ÙŠØ§Ù„Ùƒ Ù‡Ùˆ Ø§Ù„Ù…Ø§ØªÙŠØ±ÙŠÙŠÙ„ Ø§Ù„ØºØ§Ù„ÙŠØŒ ØªÙ‡Ù„Ø§ ÙÙŠÙ‡. ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ù‚ÙˆØ© Ø¨Ù„Ø§ Ø·Ø±ÙŠÙ‚Ø© Ù‡ÙŠ ØºÙŠØ± Ø§Ù„ØªØ¹Ø¨ Ø§Ù„Ù…Ø±Ø¶.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ù…Ø±Ø¶ Ø§Ù„Ø¸Ù‡Ø± (Ø§Ù„Ù‡ÙŠØ±Ù†ÙŠ)ØŒ Ø§Ù„Ø±Ø¬Ù„ÙŠÙ† Ù…Ø¹ØµÙˆÙŠÙ† ÙˆÙ„Ø§ Ø§Ù„ØªÙ‚Ø·Ø¹ Ø¯ Ù„Ù€ ÙŠÙ„ÙŠÙ†Øº (Ã©lingue) ÙÙ€ Ù„ÙŠÙØ§Ø¬.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© (L-WI7TAYA): Ø§Ù„Ø¸Ù‡Ø± Ù…Ø³Ø±Ø­ ÙˆØ§Ù„Ø±Ø¬Ù„ÙŠÙ† Ù…Ø·ÙˆÙŠÙŠÙ† Ù„Ù„Ø«Ù‚Ù„ Ù„ÙŠ Ù‚Ù„ Ù…Ù† 25 ÙƒÙŠÙ„Ùˆ. Ø§Ù„Ø¨Ø§Ù‚ÙŠ Ø¨Ù€ Ø§Ù„Ù…Ø§Ø´ÙŠÙ†Ø§Øª. Ø§Ù„ØµØ¨Ø§Ø· Ø¯ Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ø¯ÙŠÙ…Ø§.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ù‰ Ø§Ù„Ø«Ù‚Ù„ Ø¨Ø¯Ø§ ÙƒÙŠØªØ­Ø±Ùƒ ÙˆÙ„Ø§ Ø´ÙŠ ÙŠÙ„ÙŠÙ†Øº Ù…Ù‚Ø·ÙˆØ¹Ø©ØŒ Ø­Ø¨Ø³ ÙƒÙ„Ø´ÙŠ! Ù…Ø§ØªÙ‚ÙŠÙŠØ³Ø´ Ø§Ù„Ø«Ù‚Ù„ Ø¨Ù€ ÙŠØ¯ÙŠÙƒ Ø¥Ù„Ù‰ Ø¨Ø¯Ø§ ÙƒÙŠØ·ÙŠØ­.'
    },
    summary: 'Votre dos a une mÃ©moire. Chaque mauvaise posture se paie plus tard. Pour le levage, la rigueur est non nÃ©gociable.',
    technology: [
      'Exosquelettes passifs pour manutention.',
      'Ponts roulants tÃ©lÃ©commandÃ©s.',
      'Transmetteurs de charge sans fil.'
    ],
    laws: [
      'Code du travail (Maroc).',
      'Normes ISO sur le levage.',
      'RÃ¨glement de Police des Mines.'
    ],
    criticalRisks: [
      { title: 'Lumbago / Hernie', description: 'Manutention manuelle lourde ou rÃ©pÃ©titive.' },
      { title: 'Chute de charge', description: 'Rupture d\'Ã©lingue ou mauvaise fixation.' },
      { title: 'Ã‰crasement', description: 'Personnel sous la charge suspendue.' }
    ],
    goldenRules: [
      'Utiliser ses jambes et garder le dos droit pour soulever (Max 25kg).',
      'Interdiction absolue de passer sous une charge suspendue.',
      'VÃ©rifier l\'Ã©tat des Ã©lingues et manilles avant chaque levage.'
    ],
    didYouKnow: 'Le Code du travail marocain limite le poids des charges portÃ©es par les travailleurs.',
    legalBaseIds: ['L3', 'L4'],
    quiz: [
      { question: 'Comment porter un carton lourd ?', options: ['Dos rond', 'Dos droit, jambes pliÃ©es', 'Avec un bras'], correctAnswer: 1 },
      { question: 'Une Ã©lingue usÃ©e doit Ãªtre...', options: ['RÃ©parÃ©e', 'UtilisÃ©e', 'DÃ©truite et remplacÃ©e'], correctAnswer: 2 },
      { question: 'Avant levage, je vÃ©rifie...', options: ['Poids et centre de gravitÃ©', 'MÃ©tÃ©o', 'Rien'], correctAnswer: 0 },
      { question: 'Peut-on passer sous une charge suspendue ?', options: ['Oui vite', 'Jamais', 'Si on a un casque'], correctAnswer: 1 },
      { question: 'Poids max conseillÃ© seul ?', options: ['50kg', '25kg', '10kg'], correctAnswer: 1 },
      { question: 'L\'accessoire pour relier l\'Ã©lingue au crochet ?', options: ['Scotch', 'Manille', 'Clou'], correctAnswer: 1 },
      { question: 'Un levage en mine se fait sur...', options: ['Terrain mou', 'Terrain stable et horizontal', 'Une rampe'], correctAnswer: 1 },
      { question: 'Le code couleur des Ã©lingues indique...', options: ['La marque', 'La CapacitÃ© de Charge (CMU)', 'La date'], correctAnswer: 1 },
      { question: 'Un TMS est...', options: ['Trouble Musculo-Squelettique', 'Travail Minier SÃ©curisÃ©', 'Total Mine Score'], correctAnswer: 0 },
      { question: 'Quand utiliser une aide mÃ©canique (palan, chariot) ?', options: ['Tout le temps si possible', 'Quand on est fatiguÃ©', 'Jamais'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET14',
    category: 'HygiÃ¨ne & SantÃ©',
    title: 'Stockage et Manipulation des Produits Chimiques',
    introduction: 'Les huiles, graisses, rÃ©sines et produits de traitement nÃ©cessitent un stockage sÃ©curisÃ© pour Ã©viter les incendies et les contaminations.',
    fullSensitisation: {
      risks: [
        'BrÃ»lures lors de la manipulation des rÃ©sines de boulonnage.',
        'Intoxication par les vapeurs de solvants au garage.',
        'Incendie par stockage d\'huiles prÃ¨s des zones de tir.',
        'Pollution des sols par fuite de fÃ»ts de graissage.'
      ],
      prevention: [
        'Ã‰tiquetage obligatoire de tous les contenants.',
        'Usage systÃ©matique de bacs de rÃ©tention.',
        'Port des gants en nitrile et lunettes de protection.',
        'VÃ©rification des FDS avant toute manipulation.'
      ],
      kpis: [
        { label: 'RÃ©tentions conformes', value: '100%' },
        { label: 'EPI chimiques portÃ©s', value: '100%' },
        { label: 'DÃ©versements', value: '0' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - STOCKAGE ET MANIPULATION DES PRODUITS CHIMIQUES\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, l\'usage des produits chimiques et rÃ©sines doit s\'accompagner d\'une rigueur absolue. ProtÃ©ger sa peau, ses yeux et notre environnement est un devoir quotidien du mineur responsable.\n\n2. Les Risques (L-KHATAR) : La manipulation des rÃ©sines de boulonnage, acides, huiles ou solvants prÃ©sente des risques majeurs : brÃ»lures graves de la peau, inhalation de fumÃ©es et vapeurs toxiques au garage et pollution accidentelle de la nappe phrÃ©atique.\n\n3. PRÃ‰VENTION : Consultez systÃ©matiquement la Fiche de DonnÃ©es de SÃ©curitÃ© (FDS) avant usage. Portez impÃ©rativement vos EPI spÃ©cifiques : gants en nitrile Ã©pais et lunettes de protection. Utilisez des bacs de rÃ©tention pour tous les fÃ»ts liquides.\n\n4. EN CAS D\'EXPOSITION : En cas de contact cutanÃ© ou de projection dans l\'Å“il, rincez immÃ©diatement et abondamment Ã  l\'eau claire pendant au moins 15 minutes. Utilisez les douches de sÃ©curitÃ© portables et alertez l\'infirmerie.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - ØªØ®Ø²ÙŠÙ† ÙˆØ§Ø³ØªØ¹Ù…Ø§Ù„ Ø§Ù„Ù…ÙˆØ§Ø¯ Ø§Ù„ÙƒÙŠÙ…ÙŠØ§Ø¦ÙŠØ©\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø©: ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ù„Ù€ Ø¨Ø±ÙˆØ¯ÙˆÙŠ Ø´ÙŠÙ…ÙŠÙƒ ÙƒÙ†Ø®Ø¯Ù…Ùˆ Ø¨ÙŠÙ‡Ù… Ø¨Ù€ Ø§Ù„Ø­Ø°Ø± ÙˆØ§Ù„Ù‚ÙŠØ§Ø³ Ø¯ Ø§Ù„Ø³Ù„Ø§Ù…Ø©. Ø­Ù…Ø§ÙŠØ© Ø¹ÙŠÙ†Ùƒ ÙˆØ¬Ù„Ø¯Ùƒ ÙˆØ§Ù„Ø¨ÙŠØ¦Ø© ÙƒØªØ¹Ù†ÙŠ Ø£Ù†Ùƒ Ù…Ø§ÙŠÙ†ÙˆØ± Ù…Ø­ØªØ±Ù ÙƒÙŠØ­Ù…ÙŠ Ø±Ø§Ø³Ùˆ ÙˆØ®ÙˆØªÙˆ.\n\n2. Ø§Ù„Ø®Ø·Ø±: Ù„Ù€ Ø¨Ø±ÙˆØ¯ÙˆÙŠ Ø´ÙŠÙ…ÙŠÙƒ Ø¨Ø­Ø§Ù„ Ù„Ù€ Ø±ÙŠØ²ÙŠÙ† Ø¯ Ø§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬ ÙˆØ§Ù„Ø²ÙŠÙˆØª ÙŠÙ‚Ø¯Ø± ÙŠØ¯ÙŠØ± Ø­Ø±ÙˆÙ‚ ØµØ¹ÙŠØ¨Ø© ÙÙ€ Ø§Ù„Ø¬Ù„Ø¯ØŒ ÙˆÙŠÙ‚Ø¯Ø± ÙŠØ¯ÙŠØ± ØªØ³Ù…Ù… ÙÙ€ Ø§Ù„Ù†ÙØ³ Ø¨Ù€ Ø§Ù„Ø±ÙŠØ­Ø©ØŒ ÙˆÙ„Ø§ ÙŠÙˆØ³Ø® Ù„Ù€ Ø¹ÙŠÙˆÙ† Ø¯ Ù„Ù€ Ù…Ø§.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ©: Ø¯ÙŠÙ…Ø§ Ø´ÙˆÙ Ù„Ù€ ÙÙŠØ´ FDS Ù‚Ø¨Ù„ Ø§Ù„Ø®Ø¯Ù…Ø© Ø¨Ù€ Ø´ÙŠ Ø¨Ø±ÙˆØ¯ÙˆÙŠ Ø¬Ø¯ÙŠØ¯. Ø±ÙƒØ¨ Ù„Ù€ ÙƒÙˆØ§Ù†Ø· Ø¯ Ù„Ù€ Ù†ÙŠØªØ±ÙŠÙ„ ÙˆØ§Ù„Ù†ÙŠØ¸Ø§Ø±Ø§Øª Ø¯ Ø§Ù„Ø³Ù„Ø§Ù…Ø©. ÙƒØ¨ Ø§Ù„Ø²ÙŠÙˆØª Ø¯ÙŠÙ…Ø§ ÙÙ€ Ù„Ù€ Ø¨Ø§Ùƒ Ø¯ Ø±ÙŠØ·ÙˆÙ†Ø³ÙŠÙˆÙ† (bacs de rÃ©tention).\n\n4. Ø¥Ù„Ù‰ ÙƒØ§Ù† Ø§Ù„Ø®Ø·Ø±: Ø¥Ù„Ø§ Ø·Ø§Ø± Ø´ÙŠ Ø¨Ø±ÙˆØ¯ÙˆÙŠ ÙÙ€ Ø¹ÙŠÙ†Ùƒ ÙˆÙ„Ø§ ÙÙ€ ÙŠØ¯ÙƒØŒ ØºØ³Ù„ Ø¨Ù€ Ù„Ù€ Ù…Ø§ Ø§Ù„ØµØ§ÙÙŠ Ø¯ØºÙŠØ§ ÙˆØ¨Ù„Ø§ ØªØ¹Ø·Ù„ Ø¨Ù€ Ù‚Ù„ Ù…Ù† 15 Ø¯Ù‚ÙŠÙ‚Ø©ØŒ ÙˆØ¹Ù„Ù… Ù„Ù€ Ù†ÙŠØ±Ù…Ø±ÙŠ Ø¯ Ù„Ù€ Ù…ÙŠÙ†Ø© ÙÙˆØ±Ø§Ù‹.'
    },
    summary: 'La chimie est utile mais dangereuse. Un produit non identifiÃ© est un risque inacceptable.',
    technology: [
      'Armoires de sÃ©curitÃ© ventilÃ©es et ignifugÃ©es.',
      'Kits anti-pollution (buvards, absorbants).',
      'Douches de sÃ©curitÃ© et rince-oeil portables.'
    ],
    laws: [
      'Loi 24-03 sur les produits chimiques.',
      'Norme NM ISO 11014 (FDS).',
      'Directives environnementales HYDROMINE.'
    ],
    criticalRisks: [
      { title: 'BrÃ»lure chimique', description: 'Contact avec des produits corrosifs.' },
      { title: 'Pollution de la nappe', description: 'Fuite de fÃ»ts non protÃ©gÃ©s.' },
      { title: 'Incendie', description: 'Stockage de produits incompatibles.' }
    ],
    goldenRules: [
      'Consulter les Fiches de DonnÃ©es de SÃ©curitÃ© (FDS) avant usage.',
      'Utiliser des bacs de rÃ©tention pour tout stockage de liquides.',
      'Porter les EPI spÃ©cifiques (gants nitriles, lunettes).'
    ],
    didYouKnow: 'Le stockage de carburant au fond de la mine est soumis Ã  des rÃ¨gles de protection incendie trÃ¨s strictes (murs coupe-feu).',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Ã€ quoi sert la FDS ?', options: ['PublicitÃ©', 'Indique risques et secours', 'Prix'], correctAnswer: 1 },
      { question: 'Un bac de rÃ©tention doit contenir...', options: ['Le plus gros fÃ»t', '10L', 'Rien'], correctAnswer: 0 },
      { question: 'Puis-je mÃ©langer deux produits ?', options: ['Oui', 'Jamais sans avis (rÃ©action)', 'Huiles'], correctAnswer: 1 },
      { question: 'En cas de projection dans l\'oeil, je rince...', options: ['2 min', '15 min Ã  l\'eau claire', 'Pas besoin'], correctAnswer: 1 },
      { question: 'Un produit sans Ã©tiquette doit Ãªtre...', options: ['UtilisÃ© quand mÃªme', 'IsolÃ© et identifiÃ©/Ã©liminÃ©', 'JetÃ© Ã  la rigole'], correctAnswer: 1 },
      { question: 'Les gants en latex protÃ¨gent des solvants ?', options: ['Non (utiliser nitrile ou spÃ©cifique)', 'Oui', 'Parfois'], correctAnswer: 0 },
      { question: 'Le stockage des acides et bases doit Ãªtre...', options: ['Ensemble', 'SÃ©parÃ© physiquement', 'Au soleil'], correctAnswer: 1 },
      { question: 'Un produit inflammable porte quel symbole ?', options: ['Une tÃªte de mort', 'Une flamme', 'Un poisson mort'], correctAnswer: 1 },
      { question: 'Le bac de rÃ©tention empÃªche...', options: ['La pluie', 'La pollution du milieu naturel', 'Les vols'], correctAnswer: 1 },
      { question: 'Le port du masque est obligatoire si...', options: ['Vapeurs toxiques prÃ©sentes', 'Il fait froid', 'Toujours'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET15',
    category: 'Urgences',
    title: 'Plan d\'Urgence et Sauvetage Minier',
    introduction: 'La prÃ©paration face aux situations d\'urgence et la maÃ®trise du plan de secours minier sont des garanties de la survie collective en cas d\'incident majeur.',
    fullSensitisation: {
      risks: [
        'Retard d\'intervention des secours par mauvaise transmission de l\'alerte.',
        'Panique collective et perte de repÃ¨res dans l\'obscuritÃ© des galeries.',
        'Asphyxie ou intoxication par fumÃ©es toxiques de monoxyde de carbone (CO).',
        'Sur-accident lors d\'une tentative de sauvetage improvisÃ©e sans protection.'
      ],
      prevention: [
        'ConnaÃ®tre parfaitement la localisation de la chambre de refuge la plus proche.',
        'Savoir utiliser et vÃ©rifier son autosauveteur individuel en dÃ©but de poste.',
        'Savoir transmettre un message d\'alerte clair (Qui, OÃ¹, Quoi, Combien de victimes).',
        'VÃ©rifier l\'Ã©tat des tÃ©lÃ©phones d\'urgence disposÃ©s le long du rÃ©seau.'
      ],
      kpis: [
        { label: 'Chambres de refuge OK', value: '100%' },
        { label: 'Autosauveteurs inspectÃ©s', value: '100% obligatoire' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - PLAN D\'URGENCE ET SAUVETAGE MINIER\n\n1. ESPRIT DE SÃ‰CURITÃ‰ : Chez HYDROMINES, la vie humaine est sacrÃ©e et l\'anticipation collective est notre meilleure dÃ©fense. En situation d\'urgence, le sang-froid et la connaissance parfaite des procÃ©dures de sauvetage sauvent des vies.\n\n2. LES RISQUES : Lors d\'un incendie, d\'un Ã©boulement ou d\'une panne de ventilation, la panique, l\'inhalation de gaz toxiques (CO) et le manque d\'Ã©quipements d\'assistance respiratoire sont extrÃªmement mortels.\n\n3. PRÃ‰VENTION : RepÃ©rez chaque jour de travail la chambre de refuge la plus proche. VÃ©rifiez votre autosauveteur avant de descendre et formez-vous aux exercices d\'Ã©vacuation.\n\n4. EN CAS D\'EXPOSITION : Si une alerte retentit ou si vous dÃ©tectez de la fumÃ©e, enclenchez immÃ©diatement votre autosauveteur, baissez-vous (l\'air chaud monte), rejoignez la chambre de refuge la plus proche et transmettez une alerte claire au PC Secours.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ù…Ø®Ø·Ø· Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ ÙˆØ§Ù„Ø¥Ù†Ù‚Ø§Ø° Ø§Ù„Ù…Ù†Ø¬Ù…ÙŠ\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ù†Ø¸Ø§Ù… ÙˆØ§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø¯ Ø§Ù„Ø¯Ù… Ù‡Ùˆ Ø§Ù„Ø³Ù„Ø§Ø­ Ø¯ÙŠØ§Ù„Ù†Ø§ ÙÙ€ Ø§Ù„Ø´Ø¯Ø©. ÙÙ€ Ø§Ù„Ø­Ø§Ø¯Ø«Ø©ØŒ Ù„Ù€ Ø¨Ø§Ù†ÙŠÙŠÙƒ Ù‡ÙŠ Ø§Ù„Ø¹Ø¯Ùˆ ÙˆØ§Ù„ØªØ£Ù„Ù‚ Ù‡Ùˆ Ø§Ù„ØµØ§Ø­Ø¨. Ø®Ø§Øµ ÙƒÙˆÙ„Ø´ÙŠ ÙŠØ¹Ø±Ù Ø·Ø±ÙŠÙ‚ Ø§Ù„Ù†Ø¬Ø§Ø©.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ù…Ø¹ Ø§Ù„Ù…Ø´Ø§ÙƒÙ„ Ø¯ Ù„Ù€ Ù…ÙŠÙ†Ø© Ø¨Ø­Ø§Ù„ ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆÙ„Ø§ Ø§Ù„Ø¹Ø§ÙÙŠØ© Ø¯ Ø§Ù„Ø¶ÙˆØŒ ÙƒØ§ÙŠÙ† Ø±ÙŠØ³Ùƒ ÙƒØ¨ÙŠÙŠØ± Ø¯ Ø§Ù„Ù…ÙˆØª Ø¨Ù€ Ø§Ù„Ø¯Ø®Ø§Ù† Ø§Ù„Ø³Ø§Ù… COØŒ ÙˆÙ„Ø§ Ù„Ù€ Ø­Ø¨Ø³ ÙÙ€ Ù„Ù€ ØºØ§Ù„ÙŠØ±ÙŠØ§Øª Ø¨Ù„Ø§ Ø¶Ùˆ ÙˆØ¨Ù„Ø§ Ø·Ø±ÙŠÙ‚.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© (L-WI7TAYA): Ø´ÙˆÙ ÙƒÙ„ Ù†Ù‡Ø§Ø± ÙÙŠÙ† ÙƒØ§ÙŠÙ† Ù„Ù€ Ø±ÙŠÙÙˆØ¬ (refuge) Ù„ÙŠ Ù‚Ø±ÙŠØ¨ Ù„ÙŠÙƒ. Ø¹Ù‚Ù„ Ø¹Ù„Ù‰ Ø§Ù„Ù†ÙˆØ§Ù…Ø± Ø¯ Ù„Ù€ Ø±ÙŠØ¬Ù†Ø³ Ø¯ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† ÙˆØªØ£ÙƒØ¯ Ø§Ù„ØªÙ„ÙŠÙÙˆÙ†Ø§Øª Ø¯ Ù„Ù€ ØºØ§Ù„ÙŠØ±ÙŠ ÙˆØ§Ø´ Ø®Ø¯Ø§Ù…ÙŠÙ†.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¹Ù„Ù… Ø´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª ÙˆÙ‚Ù„Ùˆ Ø¯ØºÙŠØ§: Ø´ÙƒÙˆÙ†ØŸ ÙÙŠÙ†ØŸ Ø´Ù†Ùˆ ÙˆÙ‚Ø¹ØŸ ÙˆØ´Ø­Ø§Ù„ Ø¯ Ø§Ù„Ù†Ø§Ø³ØŸ Ø¥Ù„Ø§ ÙƒØ§ÙŠÙ† Ø§Ù„Ø¯Ø®Ø§Ù†ØŒ Ø±ÙƒØ¨ Ù„Ø¢Ø·ÙˆØ³ÙˆÙÙŠØªÙˆØ± (autosauveteur) Ø¯ÙŠØ§Ù„Ùƒ ÙˆÙ…Ø´ÙŠ Ù„Ù€ Ù„Ù€ Ø±ÙŠÙÙˆØ¬ Ø¨Ù„Ø§ Ù…Ø§ ØªØ¬Ø±ÙŠ.'
    },
    summary: 'Le sang-froid et la connaissance parfaite des issues et de l\'autosauveteur sauvent des vies.',
    technology: [
      'Autosauveteurs Ã  gÃ©nÃ©ration chimique d\'oxygÃ¨ne.',
      'Chambres de refuge Ã©tanches pressurisÃ©es avec filtres CO.',
      'SystÃ¨me de communication d\'urgence sans fil (Pedar).'
    ],
    laws: [
      'RÃ¨glement de Police des Mines marocain sur le sauvetage.',
      'Standards nationaux de formation des sauveteurs BG4.'
    ],
    criticalRisks: [
      { title: 'Inhalation de CO', description: 'Monoxyde de carbone mortel dÃ©gagÃ© par les incendies.' },
      { title: 'Perte de repÃ¨res', description: 'Dispersions dans le labyrinthe des galeries enfumÃ©es.' },
      { title: 'Sauvetage improvisÃ©', description: 'Accident du sauveteur par excÃ¨s de zÃ¨le sans protection.' }
    ],
    goldenRules: [
      'Porter et vÃ©rifier l\'autosauveteur individuel Ã  chaque poste.',
      'ConnaÃ®tre parfaitement l\'itinÃ©raire vers la chambre de refuge.',
      'Passer l\'alerte de maniÃ¨re calme en prÃ©cisant les informations clÃ©s.'
    ],
    didYouKnow: 'Les chambres de refuge autonomes d\'HYDROMINES d\'Oumejrane disposent d\'une rÃ©serve d\'oxygÃ¨ne et d\'eau pour tenir 36 heures.',
    legalBaseIds: ['L5'],
    quiz: [
      { question: 'Que devez-vous faire immÃ©diatement en dÃ©tectant de la fumÃ©e ?', options: ['Attendre les ordres', 'DÃ©clencher l\'autosauveteur, se baisser et Ã©vacuer vers le refuge', 'Courir au puits principal sans protection'], correctAnswer: 1 },
      { question: 'Quel type de gaz toxique est le plus dangereux lors d\'un incendie sous terre ?', options: ['Le dioxyde de carbone', 'Le monoxyde de carbone (CO)', 'L\'oxygÃ¨ne'], correctAnswer: 1 },
      { question: 'Quelle est la durÃ©e moyenne d\'autonomie des chambres de refuge d\'HYDROMINES ?', options: ['12 heures', '36 heures', '6 heures'], correctAnswer: 1 }
    ]
  },
    summary: 'La chimie est utile mais dangereuse. Un produit non identifiÃ© est un risque inacceptable.',
    technology: [
      'Armoires de sÃ©curitÃ© ventilÃ©es et ignifugÃ©es.',
      'Kits anti-pollution (buvards, absorbants).',
      'Douches de sÃ©curitÃ© et rince-oeil portables.'
    ],
    laws: [
      'Loi 24-03 sur les produits chimiques.',
      'Norme NM ISO 11014 (FDS).',
      'Directives environnementales HYDROMINE.'
    ],
    criticalRisks: [
      { title: 'BrÃ»lure chimique', description: 'Contact avec des produits corrosifs.' },
      { title: 'Pollution de la nappe', description: 'Fuite de fÃ»ts non protÃ©gÃ©s.' },
      { title: 'Incendie', description: 'Stockage de produits incompatibles.' }
    ],
    goldenRules: [
      'Consulter les Fiches de DonnÃ©es de SÃ©curitÃ© (FDS) avant usage.',
      'Utiliser des bacs de rÃ©tention pour tout stockage de liquides.',
      'Porter les EPI spÃ©cifiques (gants nitriles, lunettes).'
    ],
    didYouKnow: 'Le stockage de carburant au fond de la mine est soumis Ã  des rÃ¨gles de protection incendie trÃ¨s strictes (murs coupe-feu).',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Ã€ quoi sert la FDS ?', options: ['PublicitÃ©', 'Indique risques et secours', 'Prix'], correctAnswer: 1 },
      { question: 'Un bac de rÃ©tention doit contenir...', options: ['Le plus gros fÃ»t', '10L', 'Rien'], correctAnswer: 0 },
      { question: 'Puis-je mÃ©langer deux produits ?', options: ['Oui', 'Jamais sans avis (rÃ©action)', 'Huiles'], correctAnswer: 1 },
      { question: 'En cas de projection dans l\'oeil, je rince...', options: ['2 min', '15 min Ã  l\'eau claire', 'Pas besoin'], correctAnswer: 1 },
      { question: 'Un produit sans Ã©tiquette doit Ãªtre...', options: ['UtilisÃ© quand mÃªme', 'IsolÃ© et identifiÃ©/Ã©liminÃ©', 'JetÃ© Ã  la rigole'], correctAnswer: 1 },
      { question: 'Les gants en latex protÃ¨gent des solvants ?', options: ['Non (utiliser nitrile ou spÃ©cifique)', 'Oui', 'Parfois'], correctAnswer: 0 },
      { question: 'Le stockage des acides et bases doit Ãªtre...', options: ['Ensemble', 'SÃ©parÃ© physiquement', 'Au soleil'], correctAnswer: 1 },
      { question: 'Un produit inflammable porte quel symbole ?', options: ['Une tÃªte de mort', 'Une flamme', 'Un poisson mort'], correctAnswer: 1 },
      { question: 'Le bac de rÃ©tention empÃªche...', options: ['La pluie', 'La pollution du milieu naturel', 'Les vols'], correctAnswer: 1 },
      { question: 'Le port du masque est obligatoire si...', options: ['Vapeurs toxiques prÃ©sentes', 'Il fait froid', 'Toujours'], correctAnswer: 0 }
    ]

  },
  {
    id: 'ET16',
    category: 'Leadership',
    title: 'Leadership HSE et Vigilance PartagÃ©e',
    introduction: 'La sÃ©curitÃ© n\'est pas qu\'une affaire de rÃ¨gles, c\'est une affaire d\'attitude et d\'engagement de chacun envers soi et ses collÃ¨gues.',
    fullSensitisation: {
      risks: [
        'Habitude qui fait oublier les dangers du front.',
        'Silence face Ã  une action dangereuse d\'un collÃ¨gue.',
        'DÃ©lÃ©gation de la sÃ©curitÃ© uniquement aux responsables HSE.',
        'Manque de remontÃ©e d\'information sur les situations dangereuses.'
      ],
      prevention: [
        'Pratiquer l\'observation comportementale bienveillante avec ses collÃ¨gues.',
        'Intervenir avec courage et respect si un collÃ¨gue prend un risque.',
        'Participer activement aux causeries et retours d\'expÃ©rience.',
        'Signaler toute situation dangereuse sans crainte de reprÃ©sailles.'
      ],
      kpis: [
        { label: 'Quasi-accidents signalÃ©s', value: '> 5/mois' },
        { label: 'Taux participation causeries', value: '>= 95%' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - LEADERSHIP HSE ET VIGILANCE PARTAGÃ‰E\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, la sÃ©curitÃ© est l\'affaire de TOUS. Un vrai leader HSE n\'est pas seulement le responsable â€” c\'est chaque mineur qui prend soin de lui-mÃªme et de ses collÃ¨gues.\n\n2. Les Risques (L-KHATAR) : Lorsqu\'un geste dangereux est ignorÃ© par habitude ou par peur du conflit, c\'est un accident qui se prÃ©pare. Le silence d\'un tÃ©moin peut coÃ»ter une vie.\n\n3. PrÃ©vention (L-WI7TAYA) : Observez vos collÃ¨gues avec bienveillance. Si vous voyez un risque, parlez-en calmement et avec respect. Participez Ã  chaque causerie. Signalez chaque quasi-accident.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si un collÃ¨gue prend un risque grave, arrÃªtez le travail et intervenez. Votre intervention peut sauver une vie. Le droit de retrait est un droit lÃ©gal au Maroc.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ù‚ÙŠØ§Ø¯Ø© Ø§Ù„Ø£Ù…Ù†ÙŠØ© ÙˆØ§Ù„Ù…Ø±Ø§Ù‚Ø¨Ø© Ø§Ù„Ù…Ø´ØªØ±ÙƒØ©\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù…Ø³Ø¤ÙˆÙ„ÙŠØ© Ø¯Ø§Ù„ÙƒÙ„. ÙƒÙ„ Ø®Ø¯Ù‘Ø§Ù… Ù‡Ùˆ Ù‚Ø§Ø¦Ø¯ Ø³Ù„Ø§Ù…Ø© ÙÙ€ Ø¨Ù„Ø§ØµØªÙˆ â€” ÙƒÙŠØ­Ù…ÙŠ Ø±Ø§Ø³Ùˆ ÙˆÙƒÙŠØ­Ù…ÙŠ Ø®ÙˆØªÙˆ.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ø§Ù„ØµÙ…Øª Ø¹Ù„Ù‰ ØªØµØ±Ù Ø®Ø·ÙŠØ± ÙƒÙŠÙ‚Ø¯Ø± ÙŠÙƒÙˆÙ† Ø³Ø¨Ø¨ Ø­Ø§Ø¯Ø«Ø© ÙƒØ¨ÙŠØ±Ø©. Ø§Ù„Ø¹Ø§Ø¯Ø© ÙƒØªØ®Ù„ÙŠÙ†Ø§ Ù…Ø§ Ù†Ø´ÙˆÙÙˆØ´ Ø§Ù„Ø®Ø·Ø±.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© (L-WI7TAYA): Ø´ÙˆÙ Ø®ÙˆÙƒ Ø¨Ø§Ù„Ù…Ø­Ø¨Ø© ÙˆØ§Ù„Ø§Ù†ØªØ¨Ø§Ù‡. Ø¥Ù„Ø§ Ø´ÙØªÙŠ Ø´ÙŠ Ø®Ø·Ø±ØŒ ÙƒÙ„Ù…Ùˆ Ø¨Ø§Ù„Ù‡Ø¯ÙˆØ¡ ÙˆØ§Ù„Ø§Ø­ØªØ±Ø§Ù…. Ø´Ø§Ø±Ùƒ ÙÙ€ ÙƒÙ„ ÙƒÙˆØ²ÙŠØ±ÙŠ ÙˆØ¨Ù„Øº Ø¹Ù„Ù‰ ÙƒÙ„ Ø­Ø§Ø¯Ø«Ø© ØµØºÙŠØ±Ø©.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ ÙˆØ§Ø­Ø¯ ÙƒÙŠØ¯ÙŠØ± Ø´ÙŠ Ø®Ø·Ø± ÙƒØ¨ÙŠØ±ØŒ ÙˆÙ‚Ù Ø§Ù„Ø®Ø¯Ù…Ø© ÙˆØªÙƒÙ„Ù… Ù…Ø¹Ø§Ù‡. ØªØ¯Ø®Ù„Ùƒ ÙŠÙ‚Ø¯Ø± ÙŠÙ†Ù‚Ø° Ø±ÙˆØ­. Ø­Ù‚ Ø§Ù„Ø§Ù†Ø³Ø­Ø§Ø¨ Ù…Ù† Ø§Ù„Ø®Ø·Ø± Ù‡Ùˆ Ø­Ù‚ Ù‚Ø§Ù†ÙˆÙ†ÙŠ ÙÙ€ Ø§Ù„Ù…ØºØ±Ø¨.'
    },
    summary: 'Un leader HSE est celui qui agit, qui parle et qui protÃ¨ge â€” pas seulement celui qui porte le titre.',
    technology: [
      'Applications mobiles de signalement des comportements dangereux.',
      'Tableaux de bord de participation aux causeries en temps rÃ©el.'
    ],
    laws: [
      'Convention OIT 176 â€” droit de retrait face au danger.',
      'Code du travail marocain Art. 24 â€” obligation de signalement.'
    ],
    criticalRisks: [
      { title: 'Silence complice', description: 'Ne pas signaler un geste dangereux observÃ©.' },
      { title: 'Fatalisme', description: 'Accepter le risque comme une fatalitÃ© du mÃ©tier minier.' },
      { title: 'Pression des pairs', description: 'Agir dangereusement pour ne pas paraÃ®tre lent.' }
    ],
    goldenRules: [
      'Je signale tout quasi-accident, mÃªme mineur.',
      'J\'interviens respectueusement si un collÃ¨gue prend un risque.',
      'Je participe Ã  chaque causerie de sÃ©curitÃ© sans exception.'
    ],
    didYouKnow: 'Les entreprises avec une forte culture de signalement des quasi-accidents rÃ©duisent leurs accidents graves de 70% en 3 ans.',
    quiz: [
      { question: 'Qui est responsable de la sÃ©curitÃ© sur un chantier ?', options: ['Uniquement le responsable HSE', 'Tout le monde', 'Le chef de poste seul'], correctAnswer: 1 },
      { question: 'Que faire si vous observez un collÃ¨gue prendre un risque ?', options: ['Ignorer pour Ã©viter le conflit', 'Intervenir calmement et avec respect', 'Attendre un accident'], correctAnswer: 1 },
      { question: 'Le droit de retrait permet de...', options: ['Rentrer chez soi sans raison', 'Quitter une zone dangereuse sans sanction', 'Refuser tout travail difficile'], correctAnswer: 1 },
      { question: 'Pourquoi signaler un quasi-accident ?', options: ['Pour punir un collÃ¨gue', 'Pour Ã©viter un vrai accident futur', 'C\'est inutile'], correctAnswer: 1 },
      { question: 'Une causerie HSE dure en gÃ©nÃ©ral...', options: ['1 heure', '10 Ã  15 minutes', '3 heures'], correctAnswer: 1 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET17',
    category: 'OpÃ©rations',
    title: 'Travaux en Espaces ConfinÃ©s (Confinement/Balisage)',
    introduction: 'Les travaux en milieu confinÃ© (fosses, rÃ©servoirs, galeries mortes) enferment des atmosphÃ¨res dangereuses et des risques d\'asphyxie Ã©levÃ©s.',
    fullSensitisation: {
      risks: [
        'Asphyxie par manque d\'oxygÃ¨ne dans les rÃ©servoirs d\'exhaure ou galeries fermÃ©es.',
        'Intoxication mortelle par accumulation rapide de gaz CO, NO2 ou mÃ©thane.',
        'DifficultÃ© critique d\'auto-Ã©vacuation ou de sauvetage en cas de malaise.',
        'Explosion ou inflammation catastrophique d\'atmosphÃ¨res Ã  risque inflammable.'
      ],
      prevention: [
        'Mesure continue de l\'atmosphÃ¨re avec un dÃ©tecteur de gaz Ã©talonnÃ© avant l\'accÃ¨s.',
        'Balisage physique rigoureux et matÃ©rialisÃ© pour condamner les zones Ã  risques.',
        'Ventilation mÃ©canique continue et forcÃ©e de la zone de travail.',
        'Surveillance absolue et permanente par un veilleur dÃ©diÃ© postÃ© Ã  l\'extÃ©rieur.'
      ],
      kpis: [
        { label: 'DÃ©tection gaz avant accÃ¨s', value: '100% obligatoire' },
        { label: 'Veilleur extÃ©rieur actif', value: '1 par zone confinÃ©e' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - TRAVAUX EN ESPACES CONFINÃ‰S\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, les milieux confinÃ©s sont soumis Ã  une discipline absolue. Nous refusons de tolÃ©rer le moindre doute concernant l\'atmosphÃ¨re oÃ¹ travaillent nos mineurs.\n\n2. Les Risques (L-KHATAR) : L\'asphyxie survient sans avertissement dans les rÃ©servoirs ou les galeries non ventilÃ©es. Les gaz mortels invisibles s\'accumulent sans bruit et asphyxient instantanÃ©ment un homme.\n\n3. PrÃ©venti      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - PREMIERS SECOURS & GESTION DES BLESSURES\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, la vie humaine est notre bien suprÃªme. Apprendre Ã  poser des pansements en galerie, immobiliser un membre ou faire un brancardage est un devoir de solidaritÃ© humaine. Ã€ OUMEJRANE, nous sommes tous des secouristes prÃªts Ã  sauver un frÃ¨re.\n\n2. Les Risques (L-KHATAR) : DÃ©placer un blessÃ© suspectÃ© de fracture de la colonne sans stabilisation peut provoquer une paralysie dÃ©finitive. La poussiÃ¨re et l\'humiditÃ© de la galerie infectent instantanÃ©ment les plaies bÃ©antes. Un appel de dÃ©tresse confus Ã©gare les sauveteurs et retarde le traitement.\n\n3. PrÃ©vention (L-WI7TAYA) : Posez des pansements stÃ©riles hermÃ©tiques pour stopper l\'infection. Immobilisez toujours l\'axe tÃªte-cou-tronc avant tout dÃ©placement. Utilisez des brancards souples adaptÃ©s aux espaces complexes.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : En cas d\'accident, lancez le protocole d\'appel secours : indiquez votre identitÃ©, la localisation prÃ©cise Ã  OUMEJRANE, le nombre exact de blessÃ©s et les types de blessure. Ne dÃ©placez pas un blessÃ© de la colonne sauf danger immÃ©diat, comme un risque d\'incendie ou de de ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¥Ø³Ø¹Ø§ÙØ§Øª Ø§Ù„Ø£ÙˆÙ„ÙŠØ© ÙˆØªØ¯Ø¨ÙŠØ± Ø§Ù„Ø¥ØµØ§Ø¨Ø§Øª Ø¨Ø§Ù„Ù…Ù†Ø¬Ù…\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø¹ØªÙ‚ Ø§Ù„Ø±ÙˆØ­ ÙˆØµØ­Ø© Ù„Ø®Ø¯Ù‘Ø§Ù… Ù‡ÙŠ Ø£ØºÙ„Ù‰ Ø­Ø§Ø¬Ø© Ø¹Ù†Ø¯Ù†Ø§. ØªØ¹Ù„Ù‘ÙÙ… ÙÙ€ Ù„ØºØ§Ø± ÙƒÙŠÙØ§Ø´ ØªØ¯ÙŠÙ‘Ø± Ø£ÙˆÙ„ ÙØ§ØµÙ…Ø©ØŒ ÙˆØªØ«Ø¨Ù‘Øª Ø¹Ø¶Ùˆ Ù…Ù‡Ø±Ø³ ÙˆÙ„Ø§ ØªÙ‡Ø² Ø®ÙˆÙƒ ÙÙ€ Ù„Ø¨Ø±Ø§Ù†ÙƒØ§Ø± Ù‡Ø§Ø¯ÙŠ Ù…Ø³Ø¤ÙˆÙ„ÙŠØ© Ø¥Ù†Ø³Ø§Ù†ÙŠØ© ÙˆØªØ¶Ø§Ù…Ù† Ø­Ù‚ÙŠÙ‚ÙŠ Ø¨ÙŠÙ† Ø§Ù„Ø±Ø¬Ø§Ù„. ÙÙ€ Ø£ÙˆÙ…Ø¬Ø±Ø§Ù†ØŒ ÙƒÙ„Ù†Ø§ ÙƒØ§Ø´ÙÙŠÙ† Ù†ÙƒÙˆÙ†Ùˆ Ù…Ø³Ø¹ÙÙŠÙ† ÙˆØ§Ø¬Ø¯ÙŠÙ† Ø¨Ø§Ø´ Ù†Ø¹ØªÙ‚Ùˆ Ø®ÙˆÙ†Ø§.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): ØªÙ‡Ø²Ø§Ø² Ù…ØµØ§Ø¨ Ù…Ø´ÙƒÙˆÙƒ ÙØ§Ù„Ø³Ù„Ø³ÙˆÙ„ Ø¯ÙŠØ§Ù„ Ø¶Ù‡Ø±Ùˆ Ø¨Ù„Ø§ Ù…Ø§ ØªØ«Ø¨ØªÙˆ ÙŠÙ‚Ø¯Ø± ÙŠØ¯ÙŠØ± Ù„ÙŠÙ‡ Ø´Ù„Ù„ ÙƒÙ„ÙŠ Ø·ÙˆÙ„ Ø­ÙŠØ§ØªÙˆ. Ù„ØºØ¨Ø±Ø© ÙˆØ§Ù„Ø±Ø¶ÙˆÙ…Ø© ÙˆØ§Ù„Ù†Ø¯Ø§ÙˆØ© Ø¯ Ù„ØºØ§Ù„ÙŠØ±ÙŠ ÙƒØªØ£Ø¯ÙŠ Ù„ØªØ¹ÙÙ† Ø¯ÙŠØ±ÙŠÙƒØª Ø¯ÙŠØ§Ù„ Ø§Ù„Ø¬Ø±ÙˆØ­ Ø§Ù„Ù…ÙØªÙˆØ­Ø©. Ù„Ø¨Ù„Ù‘ÙÙŠØº Ù„Ù…Ø±ÙˆØ¨Ù„ ÙˆÙ„Ø§ Ù„Ù…Ø´ÙˆØ´ ÙƒÙŠØªÙ„Ù Ù„ÙˆÙ…Ø¨ÙŠÙ„ÙˆÙ†Ø³ ÙˆØ§Ù„Ù…Ø³Ø¹ÙÙŠÙ† ÙÙ€ Ø£ÙˆÙ…Ø¬Ø±Ø§Ù† ÙˆÙƒÙŠØªØ¹Ø·Ù„ Ø§Ù„Ø¯ÙˆØ§ Ø¹Ù„Ù‰ Ø§Ù„Ù…ØµØ§Ø¨.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© (L-WI7TAYA): Ø¯ÙŠØ± Ø¯ÙŠÙ…Ø§ ÙØ§ØµÙ…Ø© Ù…Ø¹Ù‚Ù…Ø© ÙˆÙ…Ø³Ø¯ÙˆØ¯Ø© Ù…Ø²ÙŠØ§Ù† Ù…Ù† Ù„ØºØ¨Ø±Ø© Ø¹Ù„Ù‰ Ø£ÙŠ Ø¬Ø±Ø­ ÙÙ€ Ù„Ù‚Ø§Ø¹. ØªØ¨Ø« Ø¯ÙŠÙ…Ø§ Ø§Ù„Ø±Ø§Ø³ ÙˆØ§Ù„Ø¹Ù†Ù‚ ÙˆØ§Ù„Ø¶Ù‡Ø± (l\'axe tÃªte-cou-tronc) ÙƒØ§Ù…Ù„ÙŠÙ† ÙƒÙ‚Ø·Ø¹Ø© ÙˆØ­Ø¯Ø© Ù‚Ø¨Ù„ Ù…Ø§ ØªØ­Ø±Ùƒ Ø§Ù„Ù…ØµØ§Ø¨. Ø§Ø³ØªØ¹Ù…Ù„ Ù„Ø¨Ø±Ø§Ù†ÙƒØ§Ø± Ø³Ø¨ÙŠØ³ÙŠØ§Ù„ Ø§Ù„Ø®ÙÙŠÙ (Sked) Ù„ÙŠ ÙƒÙŠØµÙ„Ø§Ø­ Ù„Ù„Ø¨Ù„Ø§ÙŠØµ Ø§Ù„Ù…Ø¶ÙŠÙ‚Ø© ÙÙ€ Ø£ÙˆÙ…Ø¬Ø±Ø§Ù†. Ø¯ÙŠØ± Ø¯ÙŠÙ…Ø§ Ù„Ø¨Ø±ÙˆØªÙˆÙƒÙˆÙ„ Ø§Ù„ØµØ­ÙŠØ­ ÙˆØ§Ù„ÙˆØ§Ø¶Ø­ Ø¯ Ù„Ø¨Ù„Ù‘ÙÙŠØº Ø¯ Ø§Ù„Ø³ÙƒÙˆØ± ÙÙ€ Ù„Ù‚Ø§Ø¹.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ ÙˆÙ‚Ø¹ ÙƒÙŠØ³ ÙÙ€ Ù„Ù‚Ø§Ø¹ØŒ Ø·Ù„Ù‚ Ù†ÙŠØ´Ø§Ù† Ø¨Ø±ÙˆØªÙˆÙƒÙˆÙ„ Ø·Ù„Ø¨ Ø§Ù„Ø³ÙƒÙˆØ±: Ù‡Ø¯Ø± Ø¨ÙˆØ¶ÙˆØ­ ÙˆÙ‚ÙˆÙ„ Ø³Ù…ÙŠØªÙƒØŒ Ø§Ù„Ø¨Ù„Ø§ØµØ© Ù†ÙŠØ´Ø§Ù† ÙÙ€ Ø£ÙˆÙ…Ø¬Ø±Ø§Ù†ØŒ Ø¹Ø¯Ø¯ Ø§Ù„Ù†Ø§Ø³ Ø§Ù„Ù…ØµØ§Ø¨ÙŠÙ† ÙˆÙ†ÙˆØ¹ Ø§Ù„Ø¶Ø±Ø¨Ø©. Ù…Ø§ ØªÙ…Ø³Ø´ ÙˆÙ…Ø§ ØªØ²Ø­Ø²Ø­Ø´ Ø£ÙŠ ÙˆØ§Ø­Ø¯ Ù…Ø¶Ø±ÙˆØ¨ ÙÙ€ Ø§Ù„Ø³Ù„Ø³ÙˆÙ„ Ø¯ Ø¶Ù‡Ø±ÙˆØŒ Ø¥Ù„Ø§ Ø¥Ø°Ø§ ÙƒØ§Ù† Ø®Ø·Ø± Ø§Ù„Ù…ÙˆØª Ø¨Ø­Ø§Ù„ ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆÙ„Ø§ Ø§Ù„Ø±Ø¯Ù… Ø§Ù„Ù…Ø¨Ø§Ø´Ø±.'
    },},
      { title: 'Explosion d\'un gaz inflammable', description: 'Accumulation explosive dÃ©clenchÃ©e par un outillage inadaptÃ©.' },
      { title: 'Intoxication du sauveteur', description: 'PÃ©nÃ©tration risquÃ©e sans protection respiratoire pour extraire un collÃ¨gue.' }
    ],
    goldenRules: [
      'Mesure obligatoire de la conformitÃ© de l\'air avant tout accÃ¨s.',
      'Veilleur dÃ©diÃ© positionnÃ© Ã  l\'extÃ©rieur tout le long des activitÃ©s.',
      'Isolation physique absolue et condamnation des accÃ¨s non autorisÃ©s.'
    ],
    didYouKnow: 'La majeure partie des dÃ©cÃ¨s en espace confinÃ© concerne les sauveteurs improvisÃ©s qui pÃ©nÃ¨trent prÃ©cipitamment pour aider un compagnon sans Ã©quipement de protection adÃ©quat.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Quelle est la premiÃ¨re action obligatoire avant de pÃ©nÃ©trer dans un espace confinÃ© ?', options: ['Mesurer l\'atmosphÃ¨re avec un dÃ©tecteur multigaz', 'Entrer rapidement pour inspecter', 'Allumer une lampe torche'], correctAnswer: 0 },
      { question: 'Quel rÃ´le est indispensable Ã  l\'extÃ©rieur lors de travaux en espace confinÃ© ?', options: ['Un surveillant dÃ©diÃ© en contact permanent', 'Aucun rÃ´le particulier', 'Un Ã©lectricien'], correctAnswer: 0 },
      { question: 'En cas d\'alarme gaz du dÃ©tecteur, que devez-vous faire ?', options: ['Ã‰vacuer immÃ©diatement la zone', 'Continuer le travail plus rapidement', 'Ã‰teindre l\'alarme'], correctAnswer: 0 }
    ]
  },
  {
    id: 'ET18',
    category: 'HygiÃ¨ne & SantÃ©',
    title: 'Fatigue, Vigilance & Sommeil du Mineur PostÃ©',
    introduction: 'La fatigue au fond de mine est un facteur de risque majeur. La baisse de vigilance en fin de poste, les micro-sommeils et la gestion dÃ©faillante du sommeil du mineur postÃ© menacent directement la sÃ©curitÃ© collective.',
    fullSensitisation: {
      risks: [
        'Micro-sommeils mortels lors de la conduite de LHD ou vÃ©hicules de transport.',
        'Baisse critique de vigilance durant les 2 derniÃ¨res heures de poste (60% des accidents de fatigue).',
        'Perte de rÃ©flexes face aux risques gÃ©otechniques (chasse ou ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±).',
        'AltÃ©ration des capacitÃ©s de dÃ©cision et perception de l\'environnement.'
      ],
      prevention: [
        'Respect impÃ©ratif du cycle de sommeil hors poste et hygiÃ¨ne de vie du mineur postÃ©.',
        'Auto-Ã©valuation rÃ©guliÃ¨re de l\'Ã©tat de fatigue (ne jamais cacher un coup de barre).',
        'Hydratation systÃ©matique et pauses rÃ©glementÃ©es durant le dernier tiers du poste.',
        'Vigilance partagÃ©e : observer activement ses Ã©quipiers et rÃ©agir aux premiers signes de somnolence (bÃ¢illements, gestes lents).'
      ],
      kpis: [
        { label: 'Mineurs formÃ©s sommeil', value: '100% obligatoire' },
        { label: 'Accidents fatigue fin poste', value: '0 cible' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - FATIGUE ET VIGILANCE AU FOND\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, prÃ©server notre intÃ©gritÃ© physique exige d\'Ãªtre Ã  100% de nos capacitÃ©s. GÃ©rer sa fatigue n\'est pas une faiblesse, c\'est une responsabilitÃ© partagÃ©e pour que tout le monde rentre sain et sauf.\n\n2. Les Risques (L-KHATAR) : La fatigue accumulÃ©e au fond altÃ¨re notre temps de rÃ©action. C\'est durant le dernier tiers du poste, particuliÃ¨rement les 2 derniÃ¨res heures de poste, que surviennent statistiquement plus de 60% des accidents de fatigue. Un micro-sommeil au volant d\'un LHD ou lors de la purge est fatal.\n\n3. PrÃ©vention (L-WI7TAYA) : Respectez scrupuleusement vos temps de rÃ©cupÃ©ration et de sommeil hors poste. Ne nÃ©gligez jamais un coup de fatigue, buvez de l\'eau rÃ©guliÃ¨rement et pratiquez la vigilance partagÃ©e dans votre Ã©quipe.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si vous ressentez une somnolence incontrÃ´lable ou observez un collÃ¨gue qui s\'endort, signalez-le immÃ©diatement. Stoppez l\'opÃ©ration en cours, placez-vous en zone sÃ©curisÃ©e hors d\'atteinte des machines en mouvement ou d\'un risque de ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±, et prÃ©venez le superviseur pour un remplacement rapide.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¹ÙŠØ§Ø¡ ÙˆÙ‚Ù„Ø© Ø§Ù„Ù†ÙˆÙ… ÙÙ€ Ø§Ù„Ù…Ù†Ø¬Ù…\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ø­ÙØ§Ø¸ Ø¹Ù„Ù‰ ØµØ­ØªÙ†Ø§ ÙˆØ³Ù„Ø§Ù…ØªÙ†Ø§ ÙƒÙŠØªØ·Ù„Ø¨ Ù†ÙƒÙˆÙ†Ùˆ ÙÙ€ ÙƒØ§Ù…Ù„ Ø§Ù„ØªØ±ÙƒÙŠØ² Ø¯ÙŠØ§Ù„Ù†Ø§. ØªØ¯Ø¨ÙŠØ± Ø§Ù„Ø¹ÙŠØ§Ø¡ Ù…Ø§Ø´ÙŠ Ø¶Ø¹ÙØŒ Ø¨Ù„ Ù…Ø³Ø¤ÙˆÙ„ÙŠØ© Ù…Ø´ØªØ±ÙƒØ© Ø¨Ø§Ø´ Ù†Ø±Ø¬Ø¹Ùˆ Ù„ÙˆÙ„ÙŠØ¯Ø§ØªÙ†Ø§ Ø³Ø§Ù„Ù…ÙŠÙ†.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ø§Ù„Ø¹ÙŠØ§Ø¡ ÙÙ€ Ø§Ù„Ù‚Ø§Ø¹ ÙƒÙŠÙ†Ù‚Øµ Ù…Ù† Ø§Ù„ØªØ±ÙƒÙŠØ² Ø¨Ø¬Ù‡Ø¯. Ø§Ù„Ø«Ù„Ø« Ø§Ù„Ø£Ø®ÙŠØ± Ø¯ Ø§Ù„Ø¨ÙˆØ³Ø·ØŒ ÙˆØ¨Ø¶Ø¨Ø· Ù‡Ø§Ø¯ÙˆÙƒ Ø§Ù„Ø¬ÙˆØ¬ Ø³ÙˆØ§ÙŠØ¹ Ø§Ù„ØªØ§Ù„ÙŠÙ†ØŒ Ù‡ÙˆÙ…Ø§ ÙÙŠÙ† ÙƒÙŠÙˆÙ‚Ø¹ÙˆØ§ ÙƒØªØ± Ù…Ù† 60% Ø¯ ÙƒØ³Ø§ÙŠØ¯ Ø§Ù„Ø¹ÙŠØ§Ø¡. ØªØºÙ…ÙŠØ¶Ø© Ø¯ Ø§Ù„Ø¹ÙŠÙ† ÙˆØ­Ø¯Ø© Ù…ÙˆØ±Ø§ Ø§Ù„ÙÙˆÙ„ÙˆÙ† Ø¯ LHD ÙˆÙ„Ø§ ÙˆÙ‚Øª ØªØµÙÙŠØ© Ø§Ù„Ø³Ù‚Ù ÙƒØªØ³Ø§Ù„ÙŠ Ø¨Ø§Ù„Ù…ÙˆØª.\n\n3. PrÃ©vention (L-WI7TAYA): Ø­ØªØ±Ù… ÙˆÙ‚Øª Ø§Ù„Ù†Ø¹Ø§Ø³ ÙˆØ§Ù„Ø±Ø§Ø­Ø© Ø¯ÙŠØ§Ù„Ùƒ ÙˆØ®ÙˆØ¯ Ù„ÙŠÙ„Ø© ÙƒØ§Ù…Ù„Ø© Ø¯ Ø§Ù„Ù†ÙˆÙ… Ù‚Ø¨Ù„ Ø§Ù„Ø¨ÙˆØ³Ø·. Ù…Ø§ ØªØ­Ù‚Ø±Ø´ Ø§Ù„Ø¹ÙŠØ§Ø¡ØŒ Ø´Ø±Ø¨ Ø§Ù„Ù…Ø§ Ø¨Ø§Ù†ØªØ¸Ø§Ù… ÙˆØ±Ø§Ù‚Ø¨ ØµØ­Ø§Ø¨Ùƒ ÙØ§Ù„ÙØ±ÙŠÙ‚ (vigilance partagÃ©e).\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ Ø­Ø³ÙŠØªÙŠ Ø¨Ø±Ø§Ø³Ùƒ ØºÙ„Ø¨ Ø¹Ù„ÙŠÙƒ Ø§Ù„Ù†Ø¹Ø§Ø³ ÙˆØ¨Ø¯Ø§ ÙƒÙŠØ¯ÙŠÙƒ Ø§Ù„ØµÙ‡ÙŠØ¯ØŒ ÙˆÙ„Ø§ Ø´ÙØªÙŠ ØµØ§Ø­Ø¨Ùƒ ÙƒÙŠØ³Ù‡Ù‰ ÙÙ€ Ø§Ù„Ø®Ø¯Ù…Ø©ØŒ Ø­Ø¨Ø³ Ø§Ù„Ø®Ø¯Ù…Ø© Ø¯ÙŠÙƒ Ø§Ù„Ø³Ø§Ø¹ØŒ ØªØ¨Ø§Ø¹Ø¯ Ø¹Ù„Ù‰ Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø§Øª ÙˆØ¨Ù„Ø§ÙŠØµ ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±ØŒ ÙˆØ¹Ù„Ù… Ø§Ù„Ø´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª ÙØ§Ù„Ø¨Ù„Ø§ØµØ© Ø¨Ø§Ø´ ÙŠØ¯ÙŠØ± Ø§Ù„ØªÙ†Ø§ÙˆØ¨ ÙˆØ§Ù„ØªØ¹ÙˆÙŠØ¶.'
    },
    summary: 'La fatigue au fond altÃ¨re gravement l\'attention. Soyez particuliÃ¨rement vigilant durant les deux derniÃ¨res heures de poste, gÃ©rez votre sommeil postÃ© et pratiquez la vigilance partagÃ©e.',
    technology: [
      'SystÃ¨mes d\'Ã©clairage personnel haute visibilitÃ© confort.',
      'Boissons Ã©nergisantes et points d\'eau rÃ©glementÃ©s au fond.',
      'Dispositifs anti-somnolence d\'aide Ã  la conduite miniÃ¨re.'
    ],
    laws: [
      'Code pÃ©nal et Code du travail sur la durÃ©e du travail minier.',
      'Directives HSE HydroMines sur la limitation de la fatigue et la vigilance collective.'
    ],
    criticalRisks: [
      { title: 'Micro-sommeil au volant', description: 'Assoupissement fatal aux commandes d\'un engin lourd en mouvement.' },
      { title: 'Accidents du dernier tiers', description: 'Survenue clinique de 60% des incidents lors des 2 derniÃ¨res heures de poste.' },
      { title: 'DÃ©faut de rÃ©action gÃ©otechnique', description: 'IncapacitÃ© d\'Ã©viter une chute de bloc ou d\'identifier un tassement par lenteur rÃ©flexe.' }
    ],
    goldenRules: [
      'Auto-Ã©valuation systÃ©matique du niveau de fatigue avant la prise de poste.',
      'ContrÃ´le mutuel et vigilance partagÃ©e face aux signes cliniques de somnolence.',
      'ArrÃªt de sÃ©curitÃ© obligatoire lors des coups de barre dans le dernier tiers du poste.'
    ],
    didYouKnow: 'Plus de 60% des accidents imputables Ã  la fatigue au fond surviennent durant la fin du poste (les deux derniÃ¨res heures), oÃ¹ le relÃ¢chement et la baisse d\'attention sont les plus critiques.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Ã€ quel moment du poste surviennent statistiquement plus de 60% des accidents liÃ©s Ã  la fatigue ?', options: ['Durant la premiÃ¨re heure de poste', 'Pendant le repas', 'Durant le dernier tiers du poste (les deux derniÃ¨res heures)'], correctAnswer: 2 },
      { question: 'Quel est le danger principal d\'un micro-sommeil au fond ?', options: ['Perdre du temps', 'Un accident mortel aux commandes d\'un engin ou pendant la purge', 'Rien de particulier'], correctAnswer: 1 },
      { question: 'Que devez-vous faire en cas de fatigue intense durant le travail ?', options: ['Forcer pour finir au plus vite', 'S\'arrÃªter en zone sÃ©curisÃ©e et alerter son superviseur', 'Se cacher dans une galerie non ventilÃ©e pour dormir'], correctAnswer: 1 },
      { question: 'La vigilance partagÃ©e consiste Ã ...', options: ['Surveiller les erreurs de son collÃ¨gue', 'Observer ses coÃ©quipiers pour identifier des signes de fatigue et rÃ©agir', 'Ignorer les signes de somnolence chez les autres'], correctAnswer: 1 },
      { question: 'Comment gÃ©rer correctement le rythme postÃ© ?', options: ['Dormir uniquement 3 heures', 'Avoir une hygiÃ¨ne de vie saine et respecter ses cycles de sommeil', 'Prendre des excitants non autorisÃ©s'], correctAnswer: 1 }
    ],
    sites: ['OUMEJRANE', 'SMI', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET19',
    category: 'Urgences',
    title: 'Premiers Secours & Gestion des Blessures',
    introduction: 'La rÃ©activitÃ© immÃ©diate lors dâ€™un accident au fond est capitale. La maÃ®trise de la pose de pansements en galerie, de lâ€™immobilisation des fractures, du brancardage et du protocole dâ€™appel de secours sauve des vies.',
    fullSensitisation: {
      risks: [
        'Aggravation tragique de traumatismes de la colonne vertÃ©brale par un brancardage inadÃ©quat.',
        'Infection foudroyante des plaies par infiltration des poussiÃ¨res et de lâ€™humiditÃ© de la galerie.',
        'Retards dâ€™intervention critiques en cas de protocole dâ€™appel secours fond dÃ©faillant.',
        'HÃ©morragie massive non contrÃ´lÃ©e faute de pose de pansements compressifs immÃ©diats.'
      ],
      prevention: [
        'Application immÃ©diate de pansements stÃ©riles Ã©tanches aux poussiÃ¨res sur toute plaie au fond.',
        'Immobilisation complÃ¨te et systÃ©matique de lâ€™axe tÃªte-cou-tronc avant tout dÃ©placement.',
        'Utilisation exclusive de brancards adaptÃ©s aux galeries confinÃ©es dâ€™OUMEJRANE.',
        'DÃ©clenchement instantanÃ© et conforme du protocole dâ€™appel secours fond.'
      ],
      kpis: [
        { label: 'Mineurs SST formÃ©s', value: '100% par Ã©quipe' },
        { label: 'Temps d\'alerte', value: '< 2 min' },
        { label: 'SST actifs', value: 'Conformes' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - PREMIERS SECOURS & GESTION DES BLESSURES\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, la vie humaine est notre bien suprÃªme. Apprendre Ã  poser des pansements en galerie, immobiliser un membre ou faire un brancardage est un devoir de solidaritÃ© humaine. Ã€ OUMEJRANE, nous sommes tous des secouristes prÃªts Ã  sauver un frÃ¨re.\n\n2. Les Risques (L-KHATAR) : DÃ©placer un blessÃ© suspectÃ© de fracture de la colonne sans stabilisation peut provoquer une paralysie dÃ©finitive. La poussiÃ¨re et l\'humiditÃ© de la galerie infectent instantanÃ©ment les plaies bÃ©antes. Un appel de dÃ©tresse confus Ã©gare les sauveteurs et retarde le traitement.\n\n3. PrÃ©vention (L-WI7TAYA) : Posez des pansements stÃ©riles hermÃ©tiques pour stopper l\'infection. Immobilisez toujours l\'axe tÃªte-cou-tronc avant tout dÃ©placement. Utilisez des brancards souples adaptÃ©s aux espaces complexes.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : En cas d\'accident, lancez le protocole d\'appel secours : indiquez votre identitÃ©, la localisation prÃ©cise Ã  OUMEJRANE, le nombre exact de blessÃ©s et les types de blessure. Ne dÃ©placez pas un blessÃ© de la colonne sauf danger immÃ©diat, comme un risque d\'incendie ou de ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø±.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¥Ø³Ø§ÙØ§Øª Ø§Ù„Ø£ÙˆÙ„ÙŠØ© ÙˆØªØ¯Ø¨ÙŠØ± Ø§Ù„Ø¥ØµØ§Ø¨Ø§Øª Ø¨Ø§Ù„Ù…Ù†Ø¬Ù…\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø¹ØªÙ‚ Ø§Ù„Ø±ÙˆØ­ ÙˆØµØ­Ø© Ø§Ù„Ø®Ø¯Ù‘Ø§Ù… Ù‡ÙŠ Ø£ØºÙ„Ù‰ Ø­Ø§Ø¬Ø© Ø¹Ù†Ø¯Ù†Ø§.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø®Ø·Ø± Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ ÙˆØ§Ù„ÙˆÙ‚Ø§ÙŠØ© ÙÙŠ Ù…Ù†Ø¬Ù… Ø§Ù„ÙƒÙˆØ¨Ø§Ù„Øª\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ØµØ­Ø© Ø§Ù„Ø®Ø¯Ø§Ù… ÙˆØ³Ù„Ø§Ù…ØªÙˆ ÙÙ€ Ø¨ÙˆØ£Ø²Ø± Ù‡ÙŠ Ø§Ù„Ù„ÙŠ ÙƒÙ†Ø³Ø¹Ø§Ùˆ Ù„ÙŠÙ‡Ø§. Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ø³Ø§Ù… ÙˆÙ…Ø®ÙÙŠØŒ ÙˆØ§Ù„ØµØ±Ø§Ù…Ø© ÙÙ€ Ø§Ø³ØªØ¹Ù…Ø§Ù„ Ø§Ù„Ù…Ø§Ø¡ ÙˆÙ‚ÙˆØ§Ù†ÙŠÙ† Ø§Ù„Ù†Ø¸Ø§ÙØ© ÙˆØ§Ù„Ù…Ø§Ø³Ùƒ P3 Ù‡ÙŠ Ø§Ù„Ø³Ù„Ø§Ø­ Ø§Ù„ÙˆØ­ÙŠØ¯ Ø¨Ø§Ø´ Ù†Ø­Ù…ÙŠÙˆ Ø±ÙŠÙˆØ§ØªÙ†Ø§ ÙˆØµØ­Ø© ÙˆÙ„Ø§Ø¯Ù†Ø§.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ù…Ø§Ø¯Ø© Ù…Ø³Ø±Ø·Ù†Ø© ÙˆÙ…ØµÙ†ÙØ© ÙÙ€ Ø§Ù„Ø¯Ø±Ø¬Ø© 1 Ù…Ù† Ù…Ù†Ø¸Ù…Ø© (CIRC). ØªÙ†ÙØ³ Ø§Ù„ØºØ¨Ø±Ø© Ø¯ÙŠØ§Ù„Ùˆ ÙƒÙŠØ¯ÙŠØ± ØªØ³Ù…Ù… Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ø§Ù„Ø­Ø§Ø¯ ÙˆØ³Ø±Ø·Ø§Ù† Ø§Ù„Ø±Ø¦Ø© ÙˆØ§Ù„Ø¬Ù„Ø¯Ø© ÙˆØ§Ù„Ù…Ø«Ø§Ù†Ø© ÙˆØ§Ù„Ø£Ø¹Ø¶Ø§Ø¡. Ø§Ù„ØªÙ‚ÙŠØ¨ Ø¨Ù„Ø§ Ù…Ø§Ø¡ (Foration Ã  sec) ÙƒÙŠÙ†Ø´Ø± ØºØ¨Ø±Ø© Ø³Ø§Ù…Ø© ÙÙ€ Ø§Ù„Ø¬Ùˆ Ø§Ù„Ù…Ø¶ÙŠÙ‘Ù‚ ÙˆÙƒÙŠÙ‚ØªÙ„ Ø§Ù„Ø®Ø¯Ø§Ù… Ø¨Ø¨Ø·Ø¡.\n\n3. Ø§Ù„ÙˆÙ‚Ø§ÙŠØ© (L-WI7TAYA): Ø§Ù„ØªÙ‚ÙŠØ¨ Ø¯ÙŠÙ…Ø§ ÙˆØ¨Ø§Ù„Ø³ÙŠÙ ÙŠÙƒÙˆÙ† Ø¨Ø§Ù„Ù…Ø§Ø¡ (Foration obligatoirement sous eau) ÙˆÙ…Ù…Ù†ÙˆØ¹ Ø§Ù„Ø®Ø¯Ù…Ø© ÙÙ€ Ø§Ù„Ù†Ø§Ø´Ù Ø¨ØµÙØ© Ù†Ù‡Ø§Ø¦ÙŠØ©. Ù„Ø¨Ø³ Ø¯ÙŠÙ…Ø§ Ø§Ù„Ù…ØµÙØ§Ø© Ø¯ Ø§Ù„ØªÙ†ÙØ³ Ø§Ù„ÙØ¦Ø© Ø§Ù„ØºÙ„ÙŠØ¸Ø© P3/FFP3 ÙˆØªÙƒÙˆÙ† Ù…Ø²ÙŠØ±Ø© Ø¹Ù„Ù‰ ÙˆØ¬Ù‡Ùƒ Ù…Ø²ÙŠØ§Ù† ÙÙ€ Ø§Ù„Ø³ÙŠÙƒØªÙˆØ±. Ø§Ù„Ø¯ÙˆØ´ ÙƒÙ„ÙŠ Ù…Ù†ÙŠÙ† ØªØ·Ù„Ø¹ ÙÙ€ Ø§Ù„ÙÙŠØ³ØªÙŠÙŠØ± ÙˆØ§Ø¬Ø¨ ÙˆÙ…ÙØ±ÙˆØ¶ Ù‚Ø¨Ù„ Ù…Ø§ ØªÙ„Ø¨Ø³ Ø­ÙˆØ§ÙŠØ¬Ùƒ Ø¯ Ø§Ù„Ø²Ù†Ù‚Ø© Ø¨Ø§Ø´ Ù…Ø§ ØªØ¯ÙŠØ´ Ø³Ù…ÙˆÙ… Ø§Ù„ÙƒÙˆØ¨Ø§Ù„Øª ÙˆØ§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ù„Ø¹Ø§Ø¦Ù„ØªÙƒ ÙÙ€ Ø§Ù„Ø¯Ø§Ø±.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ ØªÙ‚Ø·Ø¹ Ø§Ù„Ù…Ø§Ø¡ ÙÙ€ Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø© ÙˆØ¨Ø¯Ø§ Ø§Ù„ØªÙ‚ÙŠØ¨ Ù†Ø§Ø´Ù ÙÙ€ Ø¨ÙˆØ£Ø²Ø±ØŒ Ø­Ø¨Ø³ Ø§Ù„Ø®Ø¯Ù…Ø© Ø¯ÙŠÙƒ Ø§Ù„Ø³Ø§Ø¹ØŒ Ø®Ø±Ø¬ Ù„Ø¨Ù„Ø§ØµØ© Ù…Ù‡ÙˆÙŠØ©ØŒ Ø§ØºØ³Ù„ ÙˆØ¬Ù‡Ùƒ ÙˆØ¨Ø¯Ù„ Ø§Ù„ÙÙŠÙ„ØªØ± P3 Ø¯ Ù„Ù’Ù…Ø§Ø³Ùƒ Ø¹Ø§Ø¬Ù„Ø§Ù‹ ÙˆØ¹Ù„Ù… "Expert HSE Senior" ÙˆØ´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª Ø¨Ø§Ø´ ÙŠØ·Ù„Ù‚Ùˆ Ø§Ù„Ù…Ø§Ø¡ Ø¯ Ù„ÙØ±ÙˆÙ† ÙˆÙ…Ø§ ØªØ®Ø¯Ù…Ø´ Ø¨ØµÙØ© Ù†Ù‡Ø§Ø¦ÙŠØ© ÙÙ€ Ø§Ù„Ù†Ø§Ø´Ù.'ÙˆÙ‡Ø¯Ø± Ø¨ÙˆØ¶ÙˆØ­: Ø³Ù…ÙŠØªÙƒØŒ Ø§Ù„Ø¨Ù„Ø§ØµØ© Ù†ÙŠØ´Ø§Ù†ØŒ Ø¹Ø¯Ø¯ Ø§Ù„Ù†Ø§Ø³ Ø§Ù„Ù…ØªØ¶Ø±Ø±ÙŠÙ† ÙˆÙ†ÙˆØ¹ Ø§Ù„Ø¥ØµØ§Ø¨Ø©. Ù…Ø§ ØªÙ…Ø³Ø´ ÙˆÙ…Ø§ ØªØ²Ø­Ø²Ø­Ø´ Ø£ÙŠ Ù…ØµØ§Ø¨ Ø´ÙƒÙŠØªÙŠ ÙØ§Ù„Ø³Ù„Ø³ÙˆÙ„ Ø¯ÙŠØ§Ù„Ùˆ Ø¥Ù„Ø§ Ø¥Ø°Ø§ ÙƒØ§Ù† Ø®Ø·Ø± Ø§Ù„Ù…ÙˆØª Ø¨Ø­Ø§Ù„ ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆÙ„Ø§ Ø§Ù„Ø±Ø¯Ù….'
    },
    summary: 'Les premiÃ¨res minutes sont dÃ©cisives au fond. MaÃ®trisez le protocole d\'appel secours d\'Oumejrane, l\'immobilisation absolue de la colonne et le brancardage adaptÃ©.',
    technology: [
      'Brancards d\'Ã©vacuation souples SKED pour galeries Ã©troites.',
      'Trousses de pansements et compresses Ã©tanchÃ©ifiÃ©es de galerie.',
      'Ligne de communication d\'urgence directe fond/surface.'
    ],
    laws: [
      'Code du travail marocain (Article 281 sur le secourisme).',
      'RÃ¨glementation OIT 176 sur la sÃ©curitÃ© dans les mines.'
    ],
    criticalRisks: [
      { title: 'LÃ©sion mÃ©dullaire', description: 'Paralysie irrÃ©versible provoquÃ©e par un brancardage sans immobilisation.' },
      { title: 'Infection de plaie au fond', description: 'Surinfection foudroyante causÃ©e par les poussiÃ¨res de galerie.' },
      { title: 'Ã‰garation des secours', description: 'Retard de prise en charge dÃ» Ã  une imprÃ©cision du protocole d\'appel.' }
    ],
    goldenRules: [
      'Immobilisation absolue avant tout dÃ©placement de victime suspecte de fracture.',
      'Application immÃ©diate de pansements stÃ©riles Ã©tanches face Ã  l\'humiditÃ© ambiante.',
      'DÃ©clenchement instantanÃ© du protocole appel secours fond avec indications gÃ©ologiques prÃ©cises.'
    ],
    didYouKnow: 'Plus de la moitiÃ© des complications traumatiques au fond sont Ã©vitÃ©es par une simple immobilisation de lâ€™axe de la colonne et lâ€™usage de brancards souples type SKED de sauvetage dÃ¨s les premiÃ¨res secondes.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'En cas de traumatisme grave au fond de la mine, quel geste est obligatoire avant tout brancardage ?', options: ['L\'immobilisation stricte de l\'axe tÃªte-cou-tronc', 'Le massage cardiaque immÃ©diat', 'Faire marcher le blessÃ©'], correctAnswer: 0 },
      { question: 'Quel type de matÃ©riel est conÃ§u spÃ©cifiquement pour le brancardage en galerie Ã©troite ?', options: ['Le brancard souple type SKED', 'Une planche de bois rigide simple', 'Un transpalette standard'], correctAnswer: 0 },
      { question: 'Quelle est la prioritÃ© immÃ©diate pour soigner une plaie ouverte au fond et limiter l\'infection ?', options: ['Poser immÃ©diatement un pansement stÃ©rile Ã©tanche en galerie', 'Laisser la plaie Ã  l\'air libre', 'Laver la plaie avec l\'eau d\'exhaure polluÃ©e'], correctAnswer: 0 }
    ],
    sites: ['OUMEJRANE', 'SMI', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET20',
    category: 'OpÃ©rations',
    title: 'Extraction, Tonnage & SÃ©curitÃ© du Chargement',
    introduction: 'La recherche de productivitÃ© ne doit jamais primer sur la prÃ©servation des vies. Une discipline stricte garantit la stabilitÃ© du front aprÃ¨s tir et la sÃ©curitÃ© lors du chargement mÃ©canique par LHD ST2D/ST2G.',
    fullSensitisation: {
      risks: [
        'Ã‰boulement mortel du front ou de la couronne lors du chargement par godet dâ€™un front instable.',
        'Collision mortelle dâ€™un chargeur de type LHD ST2D/ST2G manÅ“uvrant sans visibilitÃ© avec un piÃ©ton.',
        'Pression de tonnage incitant Ã  sauter des Ã©tapes critiques de sÃ©curitÃ© ou de purge.',
        'Perte de liaison de communication radio fond/surface vitale pour rÃ©guler lâ€™extraction.'
      ],
      prevention: [
        'ContrÃ´le gÃ©otechnique continu de lâ€™Ã©tat du front et purge soignÃ©e aprÃ¨s chaque tir.',
        'Respect de la zone dâ€™exclusion absolue autour des chargeuses LHD ST2D ou ST2G.',
        'Arbitrage managÃ©rial ferme donnant la prioritÃ© absolue Ã  la sÃ©curitÃ© sur le rendement.',
        'Maintien dâ€™une communication bidirectionnelle permanente entre le fond et la surface.'
      ],
      kpis: [
        { label: 'Tiers de purge validÃ©s', value: '100% aprÃ¨s tir' },
        { label: 'Zone d\'exclusion LHD', value: 'ZÃ©ro dÃ©viation' },
        { label: 'Liaison radio poste', value: 'TestÃ©e conforme' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - EXTRACTION, TONNAGE & SÃ‰CURITÃ‰ DU CHARGEMENT\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, le tonnage ne justifie jamais de prendre le moindre risque gÃ©otechnique. Le respect strict de l\'Ã©quilibre rendement vs sÃ©curitÃ© Ã  KOUDIA est la condition absolue pour que chaque mineur rentre sain et sauf.\n\n2. Les Risques (L-KHATAR) : Charger la roche sous un front non purgÃ© expose Ã  un effondrement immÃ©diat et destructeur. Les chargeuses LHD ST2D et ST2G de plusieurs tonnes manÅ“uvrent avec une visibilitÃ© limitÃ©e au fond, crÃ©ant un risque de collision fatal pour les piÃ©tons.\n\n3. PrÃ©vention (L-WI7TAYA) : ExÃ©cutez une purge mÃ©ticuleuse avant toute opÃ©ration de chargement. Respectez scrupuleusement la distance de sÃ©curitÃ© et la zone d\'exclusion autour des chargeuses LHD. VÃ©rifiez la liaison radio avec la surface.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si le front d\'abattage Ã  KOUDIA prÃ©sente des signes d\'instabilitÃ©, des bruits suspects ou des chutes de pierres, stoppez immÃ©diatement l\'extraction. Reculez la chargeuse LHD ST2D/ST2G en secteur sÃ©curisÃ©, balisez l\'accÃ¨s et alertez d\'urgence l\'Expert HSE Senior.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø§Ø³ØªØ®Ø±Ø§Ø¬ØŒ Ø§Ù„Ø·ÙˆÙ†Ø§Ø¬ ÙˆØ³Ù„Ø§Ù…Ø© Ø§Ù„Ø´Ø­Ù†\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ÙˆØ®Ø§ØµØ© ÙÙ€ ÙƒÙˆØ¯ÙŠØ§ØŒ Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠ Ø§Ù„Ø£ÙˆÙ„Ù‰ ÙˆÙÙˆÙ‚ ÙƒÙ„ Ø·ÙˆÙ†Ø§Ø¬ ÙˆÙ„Ø§ Ø¥Ù†ØªØ§Ø¬. Ø§Ù„Ø®Ø¯Ø§Ù… Ø§Ù„ØµØ­ÙŠØ­ Ø§Ù„Ù„ÙŠ ÙƒÙŠØ±Ø¬Ø¹ Ù„Ø¯Ø§Ø±Ùˆ Ø³Ø§Ù„Ù… Ù‡Ùˆ Ø§Ù„Ø±Ø¨Ø­ Ø§Ù„Ø­Ù‚ÙŠÙ‚ÙŠØŒ ÙˆØ§Ù„Ø¥Ù†ØªØ§Ø¬ Ø¨Ù„Ø§ Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠ Ø®Ø·Ø± ÙƒØ¨ÙŠÙŠØ±.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ø§Ù„Ø´Ø­Ù† ÙÙ€ Ù„ÙØ±ÙˆÙ† Ø¨Ù„Ø§ ØªØµÙÙŠØ© ÙƒÙŠØ¯ÙŠØ± ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆØ§Ù„Ø±Ø¯Ù… Ø§Ù„Ù…Ù…ÙŠØª. Ø§Ù„Ù…Ø§Ù†ÙˆÙÙ’Ø± Ø¯ Ø§Ù„Ø´Ø§Ø±Ø¬ÙˆØ² (LHD ST2D/ST2G) Ù…Ø§ÙƒÙŠÙ†Ø© ØªÙ‚ÙŠÙ„Ø© ÙˆØªØªØ­Ø±Ùƒ ÙØ§Ù„Ø¶Ù„Ø§Ù… ÙˆØ§Ù„Ø¶ÙŠÙ‚ØŒ ÙˆÙ‡Ø§Ø¯Ø´ÙŠ ÙƒÙŠØ¹Ù†ÙŠ Ø®Ø·Ø± Ø§Ù„Ø¯Ù‡Ø³ ÙˆØ§Ù„Ø³Ø­Ù‚ Ù„Ø£ÙŠ ÙˆØ§Ø­Ø¯ ÙƒØ§ÙŠÙ† ÙØ§Ù„Ù…Ù†Ø·Ù‚Ø©.\n\n3. PrÃ©vention (L-WI7TAYA): ØµÙÙŠ Ø§Ù„Ø³Ù‚Ù Ø§Ù„ÙƒÙˆØ±ÙˆÙ† ÙˆØ§Ù„Ø­ÙŠØ· Ù…Ø²ÙŠØ§Ù† Ø¯ Ù„ÙØ±ÙˆÙ† Ù‚Ø¨Ù„ Ù…Ø§ ØªØ¨Ø¯Ø§ Ø§Ù„Ø´Ø­Ù† Ø¨Ø³Ø§Ø±ÙŠØ© Ø§Ù„ØªØµÙÙŠØ© Ø§Ù„Ù‚Ø§Ù†ÙˆÙ†ÙŠØ©. Ø­ØªØ±Ù… Ø§Ù„Ù…Ø³Ø§ÙØ© ÙˆØ§Ù„Ù…Ù†Ø·Ù‚Ø© Ø§Ù„Ù…Ù…Ù†ÙˆØ¹Ø© Ø¯ÙˆØ± Ø§Ù„Ø´Ø§Ø±Ø¬ÙˆØ² ÙˆÙ…Ù…Ù†ÙˆØ¹ Ù„Ø±Ø§Ø¬Ù„ÙŠÙ† ÙŠÙ‚Ø±Ø¨ÙˆØ§ Ù„Ù€Ù…Ù†Ø·Ù‚Ø© Ø¹Ù…Ù„ Ø§Ù„Ø´Ø§Ø±Ø¬ÙˆØ² ST2D/ST2G. ØªØ£ÙƒØ¯ Ø¨Ø§Ù„Ù„ÙŠ Ø§Ù„Ø±Ø§Ø¯ÙŠÙˆ ÙˆØ§Ù„Ø§ØªØµØ§Ù„ Ù…Ø§Ø¨ÙŠÙ† Ø§Ù„Ø³Ø·Ø­ ÙˆØ§Ù„Ù‚Ø§Ø¹ Ø®Ø¯Ù‘Ø§Ù….\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ Ø¨Ù†Ù„ÙŠÙƒ ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± Ø£Ùˆ ØªØ´Ù‚Ù‚Ø§Øª ÙÙ€ Ø§Ù„Ø³Ù‚Ù Ø¯ Ù„ÙØ±ÙˆÙ† ÙÙ€ ÙƒÙˆØ¯ÙŠØ§ØŒ Ø­Ø¨Ø³ Ø§Ù„Ø´Ø­Ù† ÙÙˆØ±Ø§Ù‹ØŒ Ø±Ø¬Ø¹ Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø© LHD ST2D/ST2G Ù„Ù„ÙˆØ±ØŒ Ø¯ÙŠØ± Ø¨Ø§Ø±ÙŠÙŠØ± ÙˆØ³Ø¯ Ø§Ù„ØºØ§Ù„ÙŠØ±ÙŠØŒ ÙˆØ¹Ù„Ù… "Expert HSE Senior" ÙˆØ´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª ÙØ±ÙŠØ§Ù„ØªØ§ÙŠÙ….'
    },
    summary: 'Le tonnage ne doit jamais faire oublier les risques gÃ©otechniques. Purgez le front aprÃ¨s tir, respectez la zone d\'exclusion des chargeuses ST2D/ST2G et maintenez le lien radio.',
    technology: [
      'Chargeuses-navettes souterraines certifiÃ©es LHD ST2D & ST2G.',
      'Sondes sonar de dÃ©tection de piÃ©tons intÃ©grÃ©es aux engins.',
      'RÃ©seaux de ponts radio Wi-Fi souterrains pour liaison surface.'
    ],
    laws: [
      'RÃ¨glement gÃ©nÃ©ral de la sÃ©curitÃ© dans les exploitations miniÃ¨res.',
      'Charte d\'exploitation et d\'arbitrage tonnage-sÃ©curitÃ© Hydromines.'
    ],
    criticalRisks: [
      { title: 'Ã‰boulement du front aprÃ¨s tir', description: 'Chute massive de plaques gÃ©ologiques sur le godet ou la cabine de l\'engin.' },
      { title: 'Ã‰crasement par engin LHD', description: 'Collision mortelle provoquÃ©e par une chargeuse ST2D/ST2G reculant en aveugle.' },
      { title: 'Arbitrage production dÃ©faillant', description: 'NÃ©gligence coupable des temps de purge rÃ©glementaires pour finir un poste.' }
    ],
    goldenRules: [
      'Interdiction absolue de charger ou de circuler sous un front nâ€™ayant pas Ã©tÃ© entiÃ¨rement purgÃ©.',
      'Zone dâ€™exclusion physique impÃ©rative autour de la chargeuse ST2D/ST2G en mouvement.',
      'Lien radio obligatoire constant et validÃ© entre l\'opÃ©rateur au fond de Koudia et le poste de surface.'
    ],
    didYouKnow: 'Le front dâ€™abattage est la zone la plus mouvante de la mine. Le respect des protocoles de stabilitÃ© du front et l\'interdiction des forations Ã  sec ont permis de diviser par dix les incidents gÃ©otechniques majeurs.',
    legalBaseIds: ['L2', 'L7'],
    quiz: [
      { question: 'Quel arbitrage doit toujours Ãªtre appliquÃ© par les superviseurs d\'Hydromines face au tonnage ?', options: ['La prioritÃ© absolue Ã  la sÃ©curitÃ© gÃ©otechnique sur le rendement d\'extraction', 'Augmenter le rendement mÃªme si le front n\'est pas tout Ã  fait stable', 'Ignorer les rÃ¨gles de purge en fin de poste pour atteindre le quota'], correctAnswer: 0 },
      { question: 'Quelles chargeuses LHD souterraines sont recommandÃ©es et utilisÃ©es pour l\'extraction dans ces chantiers ?', options: ['Les chargeuses certifiÃ©es LHD ST2D et ST2G', 'Des dumpers de TP ordinaires de surface', 'Des chariots lÃ©gers non FOPS'], correctAnswer: 0 },
      { question: 'Pourquoi la purge aprÃ¨s tir est-elle considÃ©rÃ©e comme une action critique au front ?', options: ['Parce qu\'elle Ã©limine les blocs suspendus instables risquant de s\'effondrer lors du chargement', 'Parce qu\'elle nettoie les pneus de la chargeuse', 'Parce qu\'elle augmente la teneur en mÃ©tal du minerai'], correctAnswer: 0 },
      { question: 'Quelle est la rÃ¨gle absolue de communication imposÃ©e par Hydromines pour l\'extraction ?', options: ['Un lien de communication et d\'alerte radio permanent et testÃ© entre le fond et la surface', 'Laisser la surface deviner l\'Ã©tat du chantier', 'Utiliser uniquement les signaux de sifflets de secours'], correctAnswer: 0 },
      { question: 'Sur quel site minier la sÃ©curitÃ© du tonnage et du front d\'abattage est-elle Ã©rigÃ©e en prioritÃ© absolue ici ?', options: ['Le site minier de KOUDIA', 'Le site de Bou-Azzer uniquement', 'Aucun site particulier'], correctAnswer: 0 }
    ],
    sites: ['KOUDIA', 'SMI', 'OUMEJRANE', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET21',
    category: 'HygiÃ¨ne & SantÃ©',
    title: 'Risque Arsenic & Protection Cobalt',
    introduction: 'Lâ€™arsenic contenu dans les poussiÃ¨res de cobalt et dâ€™arsenic de Bou-Azzer est un poison mortel redoutable classÃ© cancÃ©rogÃ¨ne du groupe 1. La foration de Bou-Azzer doit OBLIGATOIREMENT Ãªtre effectuÃ©e SOUS EAU (interdiction totale de forer Ã  sec).',
    fullSensitisation: {
      risks: [
        'DÃ©pÃ´t et inhalation chronique de poussiÃ¨res toxiques dâ€™arsenic (cancÃ©rogÃ¨ne de classe 1 CIRC).',
        'DÃ©veloppement direct de lâ€™arsenicose entraÃ®nant de graves cancers pulmonaires, cutanÃ©s et vÃ©sicaux.',
        'Mise en suspension accidentelle de poussiÃ¨res mortelles volatiles en cabine lors de la foration Ã  sec.',
        'Contamination indirecte de lâ€™entourage familial par dÃ©pÃ´t d\'arsenic sur les bleus de travail non lavÃ©s.'
      ],
      prevention: [
        'Foration impÃ©rativement et OBLIGATOIREMENT SOUS EAU (pas Ã  sec), aucune dÃ©viation autorisÃ©e.',
        'Port obligatoire et continu du demi-masque de sÃ©curitÃ© certifiÃ© haute protection P3 ou FFP3.',
        'Douche corporelle intÃ©grale de dÃ©contamination Ã  chaque remontÃ©e du fond au vestiaire.',
        'Lavage strict des mains et de la bouche avant de consommer des aliments ou de fumer.'
      ],
      kpis: [
        { label: 'Foration sous eau', value: '100% obligatoire' },
        { label: 'Masque P3 Ã©tanches', value: 'Ajustement contrÃ´lÃ©' },
        { label: 'Visite mÃ©dicale plomb/arsenic', value: 'Semestrielle obligatoire' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - RISQUE ARSENIC & PROTECTION COBALT\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, la santÃ© Ã  long terme de nos mineurs face aux risques chimiques invisibles est sacrÃ©e. Ã€ BOU-AZZER, l\'arsenic est un poison redoutable. Seule une discipline absolue d\'hygiÃ¨ne et de prÃ©vention prÃ©serve notre avenir et nos vies.\n\n2. Les Risques (L-KHATAR) : L\'arsenic de cobalt est classÃ© comme cancÃ©rogÃ¨ne du groupe 1 par le CIRC. Respirer ces poudres induit l\'arsenicose chronique, des lÃ©sions de la peau et des cancers pulmonaires. Forer Ã  sec est le geste le plus dangereux car il libÃ¨re une poussiÃ¨re invisible mortelle omniprÃ©sente au fond.\n\n3. PrÃ©vention (L-WI7TAYA) : RÃ©alisez la foration UNIQUEMENT SOUS EAU pour sceller la poussiÃ¨re dâ€™arsenic dans les boues. Portez en permanence votre demi-masque avec filtre stÃ©rile P3 ou FFP3 bien hermÃ©tique. Ne mangez jamais au fond avec les mains souillÃ©es et passez tous obligatoirement par la douche de dÃ©contamination au vestiaire Ã  chaque remontÃ©e.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si le systÃ¨me d\'arrosage tombe en panne (forant Ã  sec) ou si votre masque P3 n\'est plus Ã©tanche Ã  BOU-AZZER, arrÃªtez immÃ©diatement la foration. Reculez dans un secteur bien aÃ©rÃ© et ventilÃ©, changez dâ€™urgence votre filtre P3 et rapportez instantanÃ©ment le dysfonctionnement d\'alimentation d\'eau Ã  l\'Expert HSE Senior.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø®Ø·Ø± Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ ÙˆØ§Ù„ÙˆÙ‚Ø§ÙŠØ© ÙÙŠ Ù…Ù†Ø¬Ù… Ø§Ù„ÙƒÙˆØ¨Ø§Ù„Øª\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ØµØ­Ø© Ø§Ù„Ø®Ø¯Ø§Ù… ÙˆØ³Ù„Ø§Ù…ØªÙˆ ÙÙ€ Ø¨ÙˆØ£Ø²Ø± Ù‡ÙŠ Ø§Ù„Ù„ÙŠ ÙƒÙ†Ø³Ø¹Ø§Ùˆ Ù„ÙŠÙ‡Ø§. Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ø³Ø§Ù… ÙˆÙ…Ø®ÙÙŠØŒ ÙˆØ§Ù„ØµØ±Ø§Ù…Ø© ÙÙ€ Ø§Ø³ØªØ¹Ù…Ø§Ù„ Ø§Ù„Ù…Ø§Ø¡ ÙˆÙ‚ÙˆØ§Ù†ÙŠÙ† Ø§Ù„Ù†Ø¸Ø§ÙØ© ÙˆØ§Ù„Ù…Ø§Ø³Ùƒ P3 Ù‡ÙŠ Ø§Ù„Ø³Ù„Ø§Ø­ Ø§Ù„ÙˆØ­ÙŠØ¯ Ø¨Ø§Ø´ Ù†Ø­Ù…ÙŠÙˆ Ø±ÙŠÙˆØ§ØªÙ†Ø§ ÙˆØµØ­Ø© ÙˆÙ„Ø§Ø¯Ù†Ø§.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ù…Ø§Ø¯Ø© Ù…Ø³Ø±Ø·Ù†Ø© ÙˆÙ…ØµÙ†ÙØ© ÙÙ€ Ø§Ù„Ø¯Ø±Ø¬Ø© 1 Ù…Ù† Ù…Ù†Ø¸Ù…Ø© (CIRC). ØªÙ†ÙØ³ Ø§Ù„ØºØ¨Ø±Ø© Ø¯ÙŠØ§Ù„Ùˆ ÙƒÙŠØ¯ÙŠØ± ØªØ³Ù…Ù… Ø§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ø§Ù„Ø­Ø§Ø¯ ÙˆØ³Ø±Ø·Ø§Ù† Ø§Ù„Ø±Ø¦Ø© ÙˆØ§Ù„Ø¬Ù„Ø¯Ø© ÙˆØ§Ù„Ù…Ø«Ø§Ù†Ø© ÙˆØ§Ù„Ø£Ø¹Ø¶Ø§Ø¡. Ø§Ù„ØªÙ‚ÙŠØ¨ Ø¨Ù„Ø§ Ù…Ø§Ø¡ (Foration Ã  sec) ÙƒÙŠÙ†Ø´Ø± ØºØ¨Ø±Ø© Ø³Ø§Ù…Ø© ÙÙ€ Ø§Ù„Ø¬Ùˆ Ø§Ù„Ù…Ø¶ÙŠÙ‘Ù‚ ÙˆÙƒÙŠÙ‚ØªÙ„ Ø§Ù„Ø®Ø¯Ø§Ù… Ø¨Ø¨Ø·Ø¡.\n\n3. PrÃ©vention (L-WI7TAYA): Ø§Ù„ØªÙ‚ÙŠØ¨ Ø¯ÙŠÙ…Ø§ ÙˆØ¨Ø§Ù„Ø³ÙŠÙ ÙŠÙƒÙˆÙ† Ø¨Ø§Ù„Ù…Ø§Ø¡ (Foration obligatoirement sous eau) ÙˆÙ…Ù…Ù†ÙˆØ¹ Ø§Ù„Ø®Ø¯Ù…Ø© ÙÙ€ Ø§Ù„Ù†Ø§Ø´Ù Ø¨ØµÙØ© Ù†Ù‡Ø§Ø¦ÙŠØ©. Ù„Ø¨Ø³ Ø¯ÙŠÙ…Ø§ Ø§Ù„Ù…ØµÙØ§Ø© Ø¯ Ø§Ù„ØªÙ†ÙØ³ Ø§Ù„ÙØ¦Ø© Ø§Ù„ØºÙ„ÙŠØ¸Ø© P3/FFP3 ÙˆØªÙƒÙˆÙ† Ù…Ø²ÙŠØ±Ø© Ø¹Ù„Ù‰ ÙˆØ¬Ù‡Ùƒ Ù…Ø²ÙŠØ§Ù† ÙÙ€ Ø§Ù„Ø³ÙŠÙƒØªÙˆØ±. Ø§Ù„Ø¯ÙˆØ´ ÙƒÙ„ÙŠ Ù…Ù†ÙŠÙ† ØªØ·Ù„Ø¹ ÙÙ€ Ø§Ù„ÙÙŠØ³ØªÙŠÙŠØ± ÙˆØ§Ø¬Ø¨ ÙˆÙ…ÙØ±ÙˆØ¶ Ù‚Ø¨Ù„ Ù…Ø§ ØªÙ„Ø¨Ø³ Ø­ÙˆØ§ÙŠØ¬Ùƒ Ø¯ Ø§Ù„Ø²Ù†Ù‚Ø© Ø¨Ø§Ø´ Ù…Ø§ ØªØ¯ÙŠØ´ Ø³Ù…ÙˆÙ… Ø§Ù„ÙƒÙˆØ¨Ø§Ù„Øª ÙˆØ§Ù„Ø£Ø±Ø³Ù†ÙŠÙƒ Ù„Ø¹Ø§Ø¦Ù„ØªÙƒ ÙÙ€ Ø§Ù„Ø¯Ø§Ø±.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ ØªÙ‚Ø·Ø¹ Ø§Ù„Ù…Ø§Ø¡ ÙÙ€ Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø© ÙˆØ¨Ø¯Ø§ Ø§Ù„ØªÙ‚ÙŠØ¨ Ù†Ø§Ø´Ù ÙÙ€ Ø¨ÙˆØ£Ø²Ø±ØŒ Ø­Ø¨Ø³ Ø§Ù„Ø®Ø¯Ù…Ø© Ø¯ÙŠÙƒ Ø§Ù„Ø³Ø§Ø¹ØŒ Ø®Ø±Ø¬ Ù„Ø¨Ù„Ø§ØµØ© Ù…Ù‡ÙˆÙŠØ©ØŒ Ø§ØºØ³Ù„ ÙˆØ¬Ù‡Ùƒ ÙˆØ¨Ø¯Ù„ Ø§Ù„ÙÙŠÙ„ØªØ± P3 Ø¯ Ù„Ù’Ù…Ø§Ø³Ùƒ Ø¹Ø§Ø¬Ù„Ø§Ù‹ ÙˆØ¹Ù„Ù… "Expert HSE Senior" ÙˆØ´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª Ø¨Ø§Ø´ ÙŠØ·Ù„Ù‚Ùˆ Ø§Ù„Ù…Ø§Ø¡ Ø¯ Ù„ÙØ±ÙˆÙ† ÙˆÙ…Ø§ ØªØ®Ø¯Ù…Ø´ Ø¨ØµÙØ© Ù†Ù‡Ø§Ø¦ÙŠØ© ÙÙ€ Ø§Ù„Ù†Ø§Ø´Ù.'
    },
    summary: 'L\'arsenic et le cobalt de BOU-AZZER sont des dangers toxiques de classe 1 (CIRC). La foration sous eau obligatoire, le port du masque FFP3/P3 et la douche d\'hygiÃ¨ne sont vos protections vitales.',
    technology: [
      'Foreuses Ã©quipÃ©es d\'arrosage pressurisÃ© permanent.',
      'Demi-masques de protection Ã  Ã©tanchÃ©itÃ© accrue type P3 / FFP3.',
      'Cabines de douches de dÃ©contamination Ã  sas Ã©tanches.'
    ],
    laws: [
      'Directives de sÃ©curitÃ© et de santÃ© au travail de MANAGEM - BOU-AZZER.',
      'Code marocain de mÃ©decine du travail et des maladies professionnelles.'
    ],
    criticalRisks: [
      { title: 'Foration Ã  sec accidentelle', description: 'Inhalation foudroyante de poussiÃ¨res pures d\'arsenic CancÃ©rogÃ¨ne 1.' },
      { title: 'Arsenicose et cancers d\'origine pro', description: 'Atteintes pulmonaires et cutanÃ©es mortelles.' },
      { title: 'Transport de poussiÃ¨res toxiques', description: 'Contamination de la sphÃ¨re familiale par transport d\'arsenic sur soi.' }
    ],
    goldenRules: [
      'Foration UNIQUEMENT et obligatoirement sous eau : interdiction rigoureuse de forer Ã  sec.',
      'Port continu du masque de protection respiratoire P3/FFP3 Ã  Ã©tanchÃ©itÃ© testÃ©e.',
      'Douche corporelle intÃ©grale obligatoire au vestiaire avant de quitter le chantier de Bou-Azzer.'
    ],
    didYouKnow: 'L\'arsenic de Bou-Azzer est un cancÃ©rigÃ¨ne du groupe 1 (CIRC). Effectuer la foration sous eau permet d\'abattre plus de 98% des particules de cobalt dans les boues, Ã©vitant ainsi l\'apparition de l\'arsenicose.',
    legalBaseIds: ['L3', 'L5'],
    quiz: [
      { question: 'Dans quelle classe de danger le CIRC classe-t-il l\'arsenic prÃ©sent Ã  Bou-Azzer ?', options: ['CancÃ©rogÃ¨ne d\'origine professionnelle du Groupe 1 (CIRC)', 'MatiÃ¨re explosive lÃ©gÃ¨re', 'Substance non nocive pour la santÃ© de l\'homme'], correctAnswer: 0 },
      { question: 'Quelle est la directive d\'Hydromines concernant la foration Ã  Bou-Azzer ?', options: ['La foration obligatoirement sous eau pour capter l\'arsenic, interdiction complÃ¨te de forer Ã  sec', 'La foration Ã  sec pour gagner du temps', 'La foration manuelle sans masque ni eau'], correctAnswer: 0 },
      { question: 'Quel type de protection respiratoire est obligatoire face aux poussiÃ¨res de cobalt et d\'arsenic ?', options: ['Un demi-masque respiratoire haute protection Ã  filtre P3 ou FFP3', 'Un simple masque chirurgical en tissu', 'Pas de masque nÃ©cessaire si la galerie est ventilÃ©e'], correctAnswer: 0 }
    ],
    sites: ['BOU-AZZER', 'OUANSIMI'],
    duree: 15
  },
  {
    id: 'ET22',
    category: 'GÃ©otechnique',
    title: 'Boulonnage & Ancrage (Split Set / Boulons RÃ©sine)',
    introduction: 'La maÃ®trise du soutÃ¨nement par boulonnage (Split Set de 1.7m et boulons Ã  rÃ©sine bicomposante) est essentielle face aux risques d\'effondrements de couronne foudroyants.',
    fullSensitisation: {
      risks: [
        'Ã‰boulement catastrophique ou chute de blocs lors du forage sous une couronne non soutenue.',
        'Mauvais ancrage du boulon dÃ» Ã  un trou mal forÃ© ou Ã  un mÃ©lange dÃ©fectueux de rÃ©sine.',
        'Projection de dÃ©bris ou chute sous l\'axe de foration lors du boulonnage.',
        'Exposition Ã  des niveaux sonores extrÃªmes provoquÃ©e par la boulonneuse pneumatique.'
      ],
      prevention: [
        'Ne jamais travailler ni forer sous une zone non purgÃ©e ou sans Ã©valuation gÃ©otechnique prÃ©alable.',
        'Positionner impÃ©rativement le corps lÃ©gÃ¨rement dÃ©calÃ© par rapport Ã  l\'axe du trou (jamais directement dessous).',
        'Effectuer systÃ©matiquement le test d\'ancrage au marteau (son creux = boulon inefficace ou instable).',
        'Respecter strictement les temps de prise de la rÃ©sine bicomposante.'
      ],
      kpis: [
        { label: 'Boulons testÃ©s au marteau', value: '100% aprÃ¨s pose' },
        { label: 'Boulonnage sous couronne Ã©valuÃ©e', value: '100% conforme' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - BOULONNAGE ET ANCRAGE\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, le soutÃ¨nement est un rempart de vie absolu. Aucun mineur ne doit forer ni charger sous une couronne non sÃ©curisÃ©e. Notre discipline sur le boulonnage garantit la sÃ©rÃ©nitÃ© au fond.\n\n2. Les Risques (L-KHATAR) : Les chutes de blocs en couronne lors du forage sont mortelles. Se tenir directement sous le trou pendant la foration ou le boulonnage expose au pire danger de chute de pierre directe. Un boulon mal ancrÃ© donne une fausse sensation de sÃ©curitÃ©, risquant un Ã©boulement gÃ©nÃ©ral.\n\n3. PrÃ©vention (L-WI7TAYA) : Utilisez des boulons Split Set de 1.7m conformes ou des boulons Ã  rÃ©sine bicomposante. Ne vous positionnez jamais directement sous le trou de boulonnage en toit, tenez-vous toujours lÃ©gÃ¨rement dÃ©calÃ©. Attendez le durcissement complet de la rÃ©sine.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si le test au marteau donne un "son creux", signifiant un boulon mal ancrÃ©, ou si vous remarquez un glissement de plaque, stoppez tout. Ã‰vacuez sous zone dÃ©jÃ  soutenue, balisez l\'accÃ¨s et informez immÃ©diatement votre superviseur avant de renforcer le maillage.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø³Ù†Ø¯ Ø¨Ø§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬ ÙˆØ§Ù„Ø£Ù†ÙƒØ±Ø§Ø¬\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ø³Ù†Ø¯ Ø¯ÙŠØ§Ù„ Ø§Ù„Ø³Ù‚Ù ÙˆØ§Ù„Ø­ÙŠØ· Ù‡Ùˆ Ø§Ù„Ø³Ù„Ø§Ø­ Ø§Ù„Ø£ÙˆÙ„ Ø¯ÙŠØ§Ù„Ù†Ø§ Ø¶Ø¯ Ø§Ù„Ù…ÙˆØª. ØªØ§ Ø®Ø¯Ø§Ù… Ù…Ø§ ÙŠØ¯Ø®Ù„ ÙŠØ®Ø¯Ù… ÙˆÙ„Ø§ ÙŠØªÙ‚Ø¨ ØªØ­Øª Ø³Ù‚Ù Ù…Ø§ Ù…Ø³Ù†ÙˆØ¯Ø´ Ù…Ø²ÙŠØ§Ù†. Ø³Ù„Ø§Ù…Ø© Ø®ÙˆØªÙ†Ø§ Ù‡ÙŠ Ø§Ù„Ù„ÙˆÙ„Ø©.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): ØªØ³Ø§Ù‚Ø· Ø§Ù„Ø£Ø­Ø¬Ø§Ø± ÙˆØ§Ù„Ø±Ø¯Ù… ÙˆÙ‚Øª Ø§Ù„ØªÙ‚ÙŠØ¨ ÙƒÙŠÙƒÙˆÙ† ÙÙˆØ±ÙŠ ÙˆÙ…Ù…ÙŠØª. Ø§Ù„ÙˆÙ‚ÙˆÙ Ù†ÙŠØ´Ø§Ù† ØªØ­Øª Ø§Ù„ØªÙ‚Ø¨ Ø¯ Ø§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬ ÙÙ€ Ø§Ù„Ø³Ù‚Ù ÙƒÙŠØ¹Ø±Ø¶Ùƒ Ù„Ø®Ø·Ø± Ø§Ù„Ù…ÙˆØª Ø§Ù„Ù…Ø¨Ø§Ø´Ø± ÙÙ€ Ø­Ø§Ù„Ø© Ø·Ø§Ø­ Ø´ÙŠ Ø¨Ù„ÙˆÙƒ. Ø¨ÙˆÙ„ÙˆÙ† Ù…Ø±ÙƒÙ‘Ø¨ ØºÙ„Ø§Ø· ÙƒÙŠØ¹Ø·ÙŠ Ø¥Ø­Ø³Ø§Ø³ ÙƒØ§Ø°Ø¨ Ø¨Ø§Ù„Ø£Ù…Ø§Ù† ÙˆÙƒÙŠØ³Ø¨Ø¨ ÙÙ€ Ø±Ø¯Ù… ÙƒÙ„ÙŠ Ù„Ù„ØºØ§Ù„ÙŠØ±ÙŠ.\n\n3. PrÃ©vention (L-WI7TAYA): Ø§Ø³ØªØ¹Ù…Ù„ Ø¨ÙˆÙ„ÙˆÙ†Ø§Øª Split Set Ø¯ 1.7m ÙˆÙ„Ø§ Ø¨ÙˆÙ„ÙˆÙ†Ø§Øª RÃ©sine bicomposante. ÙÙ€ ÙˆÙ‚Øª Ø§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬ ÙÙ€ Ø§Ù„Ø³Ù‚ÙØŒ ÙˆÙ‚Ù Ø¯ÙŠÙ…Ø§ ÙÙ€ Ø§Ù„Ø¬Ù†Ø¨ Ø´ÙˆÙŠØ© ÙˆÙ…Ø§Ø¦Ù„ (jamais sous le trou)ØŒ ÙˆÙ…Ø§ØªÙˆÙ‚ÙØ´ Ù†ÙŠØ´Ø§Ù† ØªØ­Øª Ø§Ù„ØªÙ‚Ø¨. Ø¯ÙŠØ± Ø¯ÙŠÙ…Ø§ Ø§Ù„ØªØ³Øª Ø¯ Ø§Ù„Ù†Ù‚ÙŠØ± Ø¨Ø§Ù„Ù…Ø·Ø±Ù‚Ø© (test d\'ancrage au marteau)ØŒ Ø¨Ø§Ù„Ù„ÙŠ Ø§Ù„ØµÙˆØª Ø§Ù„Ù‚Ø§Ø³Ø­ Ù‡Ùˆ Ø§Ù„Ø£Ù…Ø§Ù†ØŒ ÙˆØ§Ù„ØµÙˆØª Ø§Ù„Ø®Ø§ÙˆÙŠ Ø§Ù„Ø®ÙÙŠÙ ÙƒÙŠØ¹Ù†ÙŠ Ø¨ÙˆÙ„ÙˆÙ† Ø¹ÙŠØ§Ù†.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ Ø¹Ø·Ø§Ùƒ Ø§Ù„ØªØ³Øª Ø¯ Ø§Ù„Ù…Ø·Ø±Ù‚Ø© "ØµÙˆØª Ø®Ø§ÙˆÙŠ" Ø£Ùˆ Ø¨Ø§Ù†Ù„ÙŠÙƒ Ø´ÙŠ Ø¨ÙˆÙ„ÙˆÙ† ØªØ²Ø­Ø²Ø­ ÙˆÙ„Ø§ Ø§Ù„Ø³Ù‚Ù Ø®Ø¯Ø§ Ø´Ù‚ØŒ Ø­Ø¨Ø³ Ø§Ù„Ø®Ø¯Ù…Ø© Ø¯ÙŠÙƒ Ø§Ù„Ø³Ø§Ø¹. ØªØ±Ø§Ø¬Ø¹ Ø§Ù„Ù„ÙˆØ± ØªØ­Øª Ø§Ù„Ø³Ù†Ø¯ Ø§Ù„Ù„ÙŠ ØµØ­ÙŠØ­ ÙˆÙ…Ø£Ù…Ù†ØŒ Ø¯ÙŠØ± Ø¨Ø§Ø±ÙŠÙŠØ± ØªÙ…Ù†Ø¹ Ø§Ù„Ù…Ø±ÙˆØ± ÙˆØ¹Ù„Ù… Ø§Ù„Ø´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª ÙØ§Ù„Ø¨Ù„Ø§ØµØ© Ø¨Ø§Ø´ ÙŠØªØ¹Ø§ÙˆØ¯ Ø§Ù„Ø±Ø´ ÙˆØ§Ù„Ø¨ÙˆÙ„ÙˆÙ†Ø§Ø¬.'
    },
    summary: 'Le boulonnage par Split Set de 1.7m ou rÃ©sine bicomposante est le garant de la stabilitÃ© des galeries d\'Hydromines. Ne travaillez jamais sans soutÃ¨nement vigoureux et testez systÃ©matiquement l\'ancrage.',
    technology: [
      'Boulons Ã  friction Split Set de 1.75m de qualitÃ© Ã©prouvÃ©e.',
      'Cartouches de rÃ©sine bicomposante Ã  durcissement ultra-rapide.',
      'Marteaux de test gÃ©otechnique Ã©talonnÃ©s pour l\'ancrage.'
    ],
    laws: [
      'Manuel des rÃ¨gles de l\'art gÃ©otechnique marocain.',
      'Directives de soutÃ¨nement et de foration rÃ©glementaire Hydromines.'
    ],
    criticalRisks: [
      { title: 'Forage sous toit non soutenu', description: 'Exposition mortelle Ã  un effondrement direct du front ou de la couronne.' },
      { title: 'Mauvais malaxage de la rÃ©sine', description: 'Glissement du boulon sous charge par absence d\'adhÃ©sion mÃ©canique.' },
      { title: 'DÃ©faut de positionnement du mineur', description: 'Blessure dramatique par Ã©jection de rÃ©sine ou chute directe de dÃ©bris sous le trou.' }
    ],
    goldenRules: [
      'Strict respect de la distance rÃ©glementaire d\'avancement sans soutÃ¨nement.',
      'VÃ©rification systÃ©matique de l\'ancrage par test d\'impact acoustique (marteau).',
      'Positionnement de sÃ©curitÃ© obligatoire dÃ©calÃ© hors de l\'axe du forage.'
    ],
    didYouKnow: 'Le boulonnage par Split Set s\'impose par friction sur toute la longueur du trou, tandis que les boulons Ã  rÃ©sine lient l\'acier Ã  la roche par rÃ©action chimique. Un simple test acoustique (marteau) permet de valider leur pleine efficacitÃ©.',
    legalBaseIds: ['L2', 'L7'],
    quiz: [
      { question: 'OÃ¹ le mineur doit-il se positionner par rapport Ã  l\'axe du trou lors du boulonnage en toit ?', options: ['Toujours lÃ©gÃ¨rement dÃ©calÃ© par rapport Ã  l\'axe (jamais directement dessous)', 'Directement sous le trou de forage', 'Peu importe la position'], correctAnswer: 0 },
      { question: 'Comment valide-t-on de maniÃ¨re obligatoire la bonne tenue d\'un boulon posÃ© ?', options: ['En le regardant Ã  distance', 'En effectuant systÃ©matiquement le test d\'ancrage au marteau (un son creux indique un ancrage dÃ©fectueux)', 'En tirant dessus avec les mains'], correctAnswer: 1 },
      { question: 'Quelle est la longueur rÃ©glementaire couramment utilisÃ©e pour les boulons Split Set Ã  SMI et Oumejrane ?', options: ['0.5 mÃ¨tre', '1.7 mÃ¨tre', '5 mÃ¨tres'], correctAnswer: 1 },
      { question: 'Que signifie un "son creux" lors du test d\'ancrage au marteau ?', options: ['Un boulon parfaitement ancrÃ© et solide', 'Un boulon mal ancrÃ©, inefficace et reprÃ©sentant un danger', 'Absence de roche Ã  cet endroit'], correctAnswer: 1 },
      { question: 'Est-il tolÃ©rÃ© de forer ou de travailler sous un toit non soutenu avant de boulonner ?', options: ['Oui, si le travail prend moins de 5 minutes', 'Jamais de la vie, c\'est la rÃ¨gle d\'or absolue', 'Uniquement s\'il n\'y a pas d\'eau'], correctAnswer: 1 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 15
  },
  {
    id: 'ET23',
    category: 'OpÃ©rations',
    title: 'Air ComprimÃ© & Flexibles Pneumatiques',
    introduction: 'L\'utilisation d\'air comprimÃ© sous haute pression (6 bars) pour alimenter les foreuses pneumatiques est indissociable du fond, mais comporte des risques mortels de dÃ©connexion brutale (effet fouet).',
    fullSensitisation: {
      risks: [
        'Effet fouet mortel d\'un flexible Ã˜32mm sous 6 bars de pression se dÃ©connectant subitement.',
        'Desserrage ou rupture instantanÃ©e d\'un raccord Victaulic mal positionnÃ©.',
        'PÃ©nÃ©tration d\'air comprimÃ© ou poussiÃ¨res sous la peau (embolie gazeuse mortelle).',
        'Vannes d\'isolement mal fermÃ©es lors du remplacement d\'un flexible sous pression.'
      ],
      prevention: [
        'Purge rÃ©glementaire obligatoire de tout le circuit avant tout branchement ou dÃ©connexion.',
        'Installation impÃ©rative et systÃ©matique de chaÃ®nettes ou Ã©lingues anti-fouet sur tous les raccords.',
        'Inspection visuelle mÃ©ticuleuse du flexible avant chaque dÃ©but de poste (usure, craquelures).',
        'Fermeture hermÃ©tique de toutes les vannes d\'isolement avant d\'opÃ©rer sur les lignes.'
      ],
      kpis: [
        { label: 'Ã‰lingues anti-fouet posÃ©es', value: '100% des raccords' },
        { label: 'Flexibles inspectÃ©s par poste', value: '100% de conformitÃ©' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - AIR COMPRIMÃ‰ ET FLEXIBLES PNEUMATIQUES\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, nous maÃ®trisons l\'air autant que la roche. Un flexible sous haute pression n\'est pas un simple cÃ¢ble, c\'est une ligne d\'Ã©nergie mortelle qui mÃ©rite un respect total et une inspection sans faille.\n\n2. Les Risques (L-KHATAR) : L\'effet fouet d\'un flexible Ã˜32mm sous 6 bars de pression peut briser un membre ou tuer instantanÃ©ment en cas de rupture de raccord. Fermer une vanne d\'isolement Ã  moitiÃ© ou oublier de purger avant de manipuler expose Ã  des Ã©jections brutales d\'air et de raccords Victaulic.\n\n3. PrÃ©vention (L-WI7TAYA) : Installez systÃ©matiquement des Ã©lingues anti-fouet sur tous les raccords. Purgez entiÃ¨rement la ligne avant d\'ouvrir ou de fermer un raccord. VÃ©rifiez l\'Ã©tat des flexibles et fermez hermÃ©tiquement les vannes d\'isolement d\'air.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si un flexible se dÃ©croche ou commence Ã  siffler Ã  SMI, ne tentez jamais de le rattraper ou de le plier Ã  la main alors qu\'il est sous pression. Ã‰loignez-vous immÃ©diatement de la zone d\'impact, rejoignez le compresseur ou la vanne principale de coupure pour couper l\'alimentation gÃ©nÃ©rale, puis sÃ©curisez la zone.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ø§Ù„Ø¨Ø±ÙŠØ³ÙŠÙˆÙ† Ø¯ Ø§Ù„Ø±ÙŠØ­ ÙˆØ§Ù„ÙÙŠÙ„ÙŠÙƒØ³ÙŠØ¨Ù„Ø§Øª\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ Ø§Ù„Ø·Ø§Ù‚Ø© Ø¯ Ø§Ù„Ø±ÙŠØ­ Ø§Ù„Ù…Ø¶ØºÙˆØ· Ù‡ÙŠ Ø¨Ø§Ø´ ÙƒÙ†Ø®Ø¯Ù…ÙˆØŒ ÙˆÙ„ÙƒÙ† Ø¥Ù„Ø§ Ù…Ø§ Ø­ØªØ±Ù…Ù†Ø§Ù‡Ø§Ø´ ØªÙ‚Ø¯Ø± ØªÙ‚ØªÙ„Ù†Ø§. Ù‡Ø§Ø¯ Ø§Ù„Ù‚ÙˆØ© ÙƒØªØ·Ù„Ø¨ Ø§Ù„ØµØ±Ø§Ù…Ø© ÙÙ€ Ø§Ù„Ù…Ø±Ø§Ù‚Ø¨Ø© Ø¯ÙŠØ§Ù„ Ø§Ù„ÙÙ„ÙŠÙƒØ³ÙŠØ¨Ù„Ø§Øª Ù‚Ø¨Ù„ ÙˆÙ…ÙˆØ± ÙƒÙ„ Ø¨ÙˆØ³Ø·.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): ØªÙ‚Ø·ÙŠØ¹ ÙˆÙ„Ø§ ÙØªÙŠÙ‚ Ø¯ÙŠØ§Ù„ ÙÙ„ÙŠÙƒØ³ÙŠØ¨Ù„ Ã˜32mm ØªØ­Øª Ø¶ØºØ· 6 Ø¨Ø§Ø± ÙƒÙŠØ¯ÙŠØ± "Ø¶Ø±Ø¨Ø© Ø§Ù„Ø³ÙˆØ·" (effet fouet) Ø§Ù„Ù„ÙŠ ÙƒØªÙ‚Ø¯Ø± ØªÙ‡Ø±Ø³ Ø¨Ù†Ø§Ø¯Ù… ÙˆÙ„Ø§ ØªÙ‚ØªÙ„Ùˆ ÙØ§Ù„Ø¨Ù„Ø§ØµØ©. ÙØªØ­ ØªÙŠØ¬Ø§Ù† Ù…Ù† ØºÙŠØ± purge ÙˆÙ„Ø§ vannes d\'isolement Ù…Ø³Ø¯ÙˆØ¯ÙŠÙ† ØºÙŠ Ø¨Ø§Ù„Ù†Øµ ÙƒÙŠØ£Ø¯ÙŠ Ù„Ù‚Ø°Ù Ø­Ø¯ÙŠØ¯ÙŠ Ù…ÙØ§Ø¬Ø¦ Ø¯ Ø±Ø§ÙƒÙˆØ±Ø§Øª Victaulic ÙˆÙƒÙŠØ¯ÙŠØ± ÙƒØ§Ø±Ø«Ø©.\n\n3. PrÃ©vention (L-WI7TAYA): Ø¯ÙŠØ± Ø¯ÙŠÙ…Ø§ Ø§Ù„Ø³Ù„Ø§Ø³Ù„ Ø¯ Ù„Ù…Ø§Ù†Ø¹ (Ã©lingues anti-fouet) ÙÙ€ ÙƒØ§Ø¹ Ø§Ù„ØªÙ„Ø§Ù‚ÙŠØ§ ÙˆØ§Ù„Ø±Ø§ÙƒÙˆØ±Ø§Øª Ø¨Ù„Ø§ Ø¥Ø³ØªØ«Ù†Ø§Ø¡. Ø¨ÙˆØ±Ø¬ÙŠ (purger) Ø§Ù„Ø±ÙŠØ­ Ù…Ø²ÙŠØ§Ù† Ù‚Ø¨Ù„ Ù…Ø§ ØªØ­Ù„ ÙˆÙ„Ø§ ØªØ³Ø¯ Ø£ÙŠ ØªÙ„Ø§Ù‚ÙŠØ©. Ø±Ø§Ù‚Ø¨ Ø¯ÙŠÙ…Ø§ Ù„Ù€ flexibles ÙˆØ§Ø´ Ø·Ø§ÙŠØ¨ÙŠÙ† ÙˆÙ„Ø§ ÙÙŠÙ‡Ù… Ø´Ù‚ØŒ ÙˆØªØ£ÙƒØ¯ Ø¨Ø§Ù„Ù„ÙŠ Ù„Ù€ vannes d\'isolement Ù…Ø³Ø¯ÙˆØ¯ÙŠÙ† Ù…Ø²ÙŠØ§Ù† Ø¨Ø§Ù„Ù„ÙˆØ·Ùˆ (LOTO).\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ ØªÙÙ„Øª Ø´ÙŠ ÙÙ„ÙŠÙƒØ³ÙŠØ¨Ù„ ÙˆØ¨Ø¯Ø§ ÙŠØ¶Ø±Ø¨ Ù„ÙŠÙ…ÙŠÙ† ÙˆÙ„ÙŠØ³Ø§Ø± Ø£Ùˆ ØµÙˆÙ†Ù‰ Ø³ÙŠÙÙ„Ùˆ ÙÙ€ SMIØŒ Ù…Ø§ ØªØ­Ø§ÙˆÙ„Ø´ ØªÙ‚Ø¨Ø·Ùˆ ÙˆÙ„Ø§ ØªØ­Ø¨Ø³Ùˆ Ø¨ÙŠØ¯Ùƒ ÙˆÙ‡Ùˆ ÙÙ€ Ø§Ù„Ø¨Ø±ÙŠØ³ÙŠÙˆÙ†. ØªØ¨Ø§Ø¹Ø¯ Ù…Ù†Ùˆ ÙÙˆØ±Ø§Ù‹ØŒ ÙˆÙ‡Ø±Ø¨ Ù…Ù† Ø³ÙŠÙƒØªÙˆØ± Ø§Ù„Ø¶Ø±Ø¨Ø©ØŒ ÙˆØ§Ù…Ø´ÙŠ Ù„Ù„Ø±ÙˆØ¨ÙŠÙ†ÙŠ ÙˆÙ„Ø§ Ù„Ù€ compresseur Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠ ÙˆØ³Ø¯ Ø§Ù„Ø±ÙŠØ­ Ø¯ Ø§Ù„ØºØ§Ù„ÙŠØ±ÙŠ ÙƒØ§Ù…Ù„ Ø¹Ø§Ø¯ ØµÙ„Ø­ Ù„Ù€ Ø±Ø§ÙƒÙˆØ±.'
    },
    summary: 'L\'air comprimÃ© sous pression de 6 bars porte un risque mortel de coup de fouet. Purgez obligatoirement les circuits avant manipulation, employez des Ã©lingues anti-fouet et contrÃ´lez l\'isolement des lignes.',
    technology: [
      'ChaÃ®nes et Ã©lingues de sÃ©curitÃ© en acier (fouette-garde).',
      'Raccords rapides sÃ©curisÃ©s Ã  verrouillage mÃ©canique Victaulic.',
      'Vannes de purge Ã  boisseau sphÃ©rique cadenassables.'
    ],
    laws: [
      'Consignes managÃ©riales pour l\'utilisation sans accident des Ã©quipements pneumatiques.',
      'Normes de protection des raccordements sous pression (OIT 176).'
    ],
    criticalRisks: [
      { title: 'Coups de fouet ou rupture raccord', description: 'GÃ©nÃ©ration de trajectoires fustigeantes mortelles par dÃ©tachement de flexible.' },
      { title: 'DÃ©faut d\'Ã©tanchÃ©itÃ© des vannes', description: 'Surpression rÃ©siduelle relÃ¢chÃ©e brutalement en pleine maintenance.' },
      { title: 'Embolie par contact direct d\'air', description: 'Infiltration mortelle d\'air comprimÃ© Ã  travers l\'Ã©piderme par action directe.' }
    ],
    goldenRules: [
      'Purge d\'air obligatoire vÃ©rifiÃ©e au manomÃ¨tre avant de dÃ©brancher.',
      'Montage systÃ©matique et verrouillÃ© d\'Ã©lingues anti-fouet sur les canalisations d\'air.',
      'VÃ©rification de l\'absence complÃ¨te d\'usure ou de hernie sur les gaines souples.'
    ],
    didYouKnow: 'Un flexible de 32 mm sous 6 bars accumule une Ã©nergie cinÃ©tique Ã©quivalente Ã  l\'impact direct d\'une masse mÃ©tallique en pleine course. L\'Ã©lingue de sÃ©curitÃ© est le seul Ã©cran permettant d\'inhiber ce rÃ©flexe fouetteur mortel.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Quel est l\'impact potentiel du flexible Ã˜32mm qui Ã©clate sous 6 bars sans Ã©lingue de sÃ©curitÃ© ?', options: ['Un lÃ©ger coup de vent', 'Un effet fouet (coup de fouet) de vitesse mortelle qui peut briser un membre ou tuer instantanÃ©ment', 'Aucun dommage'], correctAnswer: 1 },
      { question: 'Quelle intervention est strictement obligatoire avant de dÃ©connecter un tuyau pneumatique ?', options: ['La purge complÃ¨te du circuit d\'air comprimÃ©', 'L\'arrosage Ã  grande eau', 'Replier le flexible en deux'], correctAnswer: 0 },
      { question: 'Quel Ã©quipement permet de retenir un flexible sous pression en cas de rupture de raccord ?', options: ['Une Ã©lingue ou chaÃ®nette anti-fouet posÃ©e sur chaque jonction', 'Du ruban adhÃ©sif classique', 'Un simple serre-cÃ¢ble en plastique'], correctAnswer: 0 },
      { question: 'Que risque-t-on en opÃ©rant sur un flexible avec des vannes d\'isolement mal fermÃ©es ?', options: ['Une fuite de poussiÃ¨re lÃ©gÃ¨re', 'Une Ã©jection brutale de l\'air et des raccords pouvant causer de graves blessures', 'Une diminution mineure du dÃ©bit d\'air'], correctAnswer: 1 },
      { question: 'Peut-on tenter d\'arrÃªter Ã  la main un flexible qui fouette sous pression ?', options: ['Oui, si on a des gants en cuir Ã©pais', 'Absolument pas, il faut d\'abord couper l\'alimentation Ã  la vanne principale', 'Seulement en marchant dessus'], correctAnswer: 1 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  },
  {
    id: 'ET24',
    category: 'HygiÃ¨ne & SantÃ©',
    title: 'Protection Auditive & SurditÃ© Professionnelle',
    introduction: 'Face Ã  des pointes sonores dÃ©passant 115dB (foreuse, LHD, tirs) au fond du mine, la surditÃ© professionnelle est progressive, indolore mais totalement irrÃ©versible.',
    fullSensitisation: {
      risks: [
        'Atteinte irrÃ©versible de l\'appareil auditif dÃ¨s 85dB d\'exposition rÃ©pÃ©tÃ©e de 8h.',
        'Niveaux de bruit destructeurs frÃ´lant 115dB lors de la foration ou du tir.',
        'NÃ©gligence fatale due Ã  l\'absence de douleur immÃ©diate (la surditÃ© est sournoise).',
        'Perte progressive de socialisation et impossibilitÃ© d\'entendre ses enfants.'
      ],
      prevention: [
        'Port systÃ©matique et obligatoire des bouchons d\'oreille certifiÃ©s Earsoft au fond.',
        'Double protection auditive (bouchons + casque anti-bruit) lors de la foration.',
        'Ã‰loignement maximal des chantiers en activitÃ© ou des compresseurs en service.',
        'DÃ©pistage pÃ©riodique rÃ©gulier par audiogramme mÃ©dical.'
      ],
      kpis: [
        { label: 'Bouchons de type Earsoft portÃ©s', value: '100% au fond' },
        { label: 'Double protetion foration', value: '100% de conformitÃ©' }
      ],
      speech: 'MOMENT DE SÃ‰CURITÃ‰ HYDROMINES - PROTECTION AUDITIVE ET SURDITÃ‰\n\n1. Esprit de sÃ©curitÃ© (R-ROU7 D S-SEKURITÃ‰) : Chez Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†, nous protÃ©geons tous nos sens. Au fond, le bruit est un ennemi invisible mais destructeur. PrÃ©server son ouÃ¯e est essentiel pour rester efficace et prÃ©server sa vie personnelle et familiale.\n\n2. Les Risques (L-KHATAR) : Les niveaux sonores au fond dÃ©passent rÃ©guliÃ¨rement 110dB (115dB pour une foreuse pneumatique). Le seuil de danger irrÃ©versible est de seulement 85dB sur 8h. La surditÃ© professionnelle s\'installe sans douleur clinique, mais elle est irrÃ©versible et dÃ©truit votre vie de famille.\n\n3. PrÃ©vention : Mettez vos bouchons d\'oreille Earsoft en entrant au fond. Portez impÃ©rativement le casque anti-bruit par-dessus lors de la foration et du tir. Respectez le repos auditif.\n\n4. Cas d\'exposition/Urgence (ILA KAN L-KHATAR) : Si vous ressentez un sifflement ou bourdonnement intense (acouphÃ¨ne) aprÃ¨s un passe, ou si vous n\'entendez plus correctement les signaux faibles au fond, arrÃªtez-vous. Signalez-le Ã  l\'Expert HSE Senior d\'Hydromines pour effectuer un examen audiomÃ©trique et rÃ©viser vos dispositifs protecteurs.',
      speechDarija: 'ÙˆÙ‚Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø© Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ† - Ù…Ø­Ø§Ø±Ø¨Ø© Ø§Ù„ØµØ¯Ø§Ø¹ ÙˆØ§Ù„Ø³Ù…Ø¹ ÙÙ€ Ø§Ù„Ù…Ù†Ø¬Ù…\n\n1. Ø±ÙˆØ­ Ø§Ù„Ø³Ù„Ø§Ù…Ø© (R-ROU7 D S-SEKURITÃ‰): ÙÙ€ Ù‡ÙŠØ¯Ø±ÙˆÙ…ÙŠÙ†ØŒ ÙˆØ¯Ù†ÙŠÙ†Ø§ ÙˆØµØ­ØªÙ†Ø§ Ù‡Ù…Ø§ Ø§Ù„Ø³Ø§Ø³ Ø¯ Ø§Ù„Ø­ÙŠØ§Ø© Ø¯ÙŠØ§Ù„Ù†Ø§. Ø§Ù„ØµØ¯Ø§Ø¹ ÙÙ€ Ø§Ù„Ù‚Ø§Ø¹ Ø¹Ø¯Ùˆ Ù…Ø®ÙÙŠ ÙˆÙ…Ø§ ÙƒÙŠØ±Ø­Ù…Ø´ Ø§Ù„Ø³Ù…Ø¹. Ø§Ù„Ø­ÙØ§Ø¸ Ø¹Ù„Ù‰ Ø§Ù„Ø³Ù…Ø¹ Ø¯ÙŠØ§Ù„Ù†Ø§ ÙˆØ§Ø¬Ø¨ Ø¨Ø§Ø´ Ù†Ù‚Ø¯Ø±Ùˆ Ù†Ø®Ø¯Ù…Ùˆ ÙˆÙ†Ø³Ù…Ø¹Ùˆ ÙˆÙ„ÙŠØ¯Ø§ØªÙ†Ø§ ÙˆØ¹Ø§Ø¦Ù„Ø§ØªÙ†Ø§ ÙÙ€ Ø§Ù„Ø¯Ø§Ø±.\n\n2. Ø§Ù„Ù…Ø®Ø§Ø·Ø± (L-KHATAR): Ø§Ù„ØµØ¯Ø§Ø¹ ÙÙ€ Ø§Ù„Ù‚Ø§Ø¹ ÙƒÙŠØ¨Ø§Ø³Ø§ 110dB (Ø§Ù„ØªÙ‚ÙŠØ¨ Ø¨Ø§Ù„Ø±ÙŠØ­ ÙƒÙŠØµÙ†Ø¹ 115dB). Ø§Ù„Ù‚Ø§Ù†ÙˆÙ† ÙƒÙŠØ­Ø°Ø± Ù…Ù† Ø§Ù„Ø®Ø·Ø± Ø§Ø¨ØªØ¯Ø§Ø¡ Ù…Ù† 85dB. Ø§Ù„ØµØ±Ø¹ ÙˆØ§Ù„ØµØ¯Ø§Ø¹ d\'oreilles Ù…Ø§ ÙƒÙŠØ¯ÙŠØ±Ø´ Ø§Ù„Ø­Ø±ÙŠÙ‚ ÙÙ€ Ø§Ù„Ù„ÙˆÙ„ØŒ ÙˆÙ„ÙƒÙ† Ù…Ù†ÙŠÙ† ÙƒÙŠÙ…Ø´ÙŠ Ø§Ù„Ø³Ù…Ø¹ ÙƒÙŠÙ…Ø´ÙŠ Ù„Ù„Ø£Ø¨Ø¯ ÙˆÙ…ÙƒÙŠØ¨Ù‚Ø§Ø´ ÙŠØ±Ø¬Ø¹. ÙˆÙ‚ÙŠÙ„Ø© Ù…Ø§ ØªØ³Ù…Ø¹ ÙˆÙ„Ø§Ø¯Ùƒ ÙƒÙŠÙ‡Ø¯Ø±Ùˆ Ù…Ø¹Ø§Ùƒ ÙÙ€ Ø§Ù„Ø¯Ø§Ø± ÙŠÙˆÙ…Ø§ Ù…Ø§ (La surditÃ© est irrÃ©versible).\n\n3. PrÃ©vention (L-WI7TAYA): Ø¯ÙŠØ± Ø¯ÙŠÙ…Ø§ Ù„Ù€ bouchons d\'oreille Ù†ÙˆØ¹ Earsoft Ù‚Ø¨Ù„ Ù…Ø§ ØªÙ†Ø²Ù„ Ù„Ù‚Ø§Ø¹ Ø§Ù„Ù…Ù†Ø¬Ù…. Ø¯ÙŠØ± ÙƒØ§Ø³Ùƒ Ø§Ù„ØµØ¯Ø§Ø¹ (casque anti-bruit) ÙÙˆÙ‚ Ø§Ù„Ø¨ÙˆØ´ÙˆÙ†Ø§Øª ÙˆÙ‚Øª Ø§Ù„ØªÙ‚ÙŠØ¨ Ø¨Ø§Ù„Ø¨ÙŠØ±ÙÙˆØ±Ø§ØªÙˆØ± ÙˆØ§Ù„Ø¶Ø±Ø¨. ØªØ¨Ø§Ø¹Ø¯ Ù…Ù† Ø§Ù„Ù…Ø§ÙƒÙŠÙ†Ø§Øª Ø§Ù„Ù„ÙŠ Ù…Ø¬Ù‡Ø¯Ø© ÙˆØ§Ù„ÙƒÙˆÙ…Ø¨Ø±ÙŠØ³ÙˆØ±Ø§Øª.\n\n4. Ø­Ø§Ù„Ø© Ø§Ù„ØªØ¹Ø±Ø¶/Ø§Ù„Ø·ÙˆØ§Ø±Ø¦ (ILA KAN L-KHATAR): Ø¥Ù„Ø§ Ø­Ø³ÙŠØªÙŠ Ø¨ÙˆØ´ÙŠØ´ ÙˆÙ„Ø§ ØµÙÙŠØ± Ù…Ø¬Ù‡Ø¯ ÙÙ€ ÙˆØ¯Ù†Ùƒ Ù…ÙˆØ±Ø§ Ø§Ù„Ø¨ÙˆØ³Ø·ØŒ ÙˆÙ„Ø§ ØªÙ‚Ø§Ù„ Ø¹Ù„ÙŠÙƒ Ø§Ù„Ø³Ù…Ø¹ ÙÙ€ Ø§Ù„Ù‚Ø§Ø¹ Ø­ØªÙ‰ Ù…Ø¨Ù‚ÙŠØªÙŠØ´ ØªØ³Ù…Ø¹ Ù„Ø§Ø±ÙŠØ§Ù„ ÙˆÙ„Ø§ Ø±Ø§Ø¯ÙŠÙˆ Ø¯ Ø§Ù„Ø³ÙƒÙˆØ±ØŒ Ø¹Ù„Ù… Ø´Ø§Ù Ø¯Ùˆ Ø¨ÙˆØ³Øª ÙÙˆØ±Ø§ØŒ ÙˆØ§Ù…Ø´ÙŠ Ù…Ø¹ Expert HSE Senior Ù„Ù„Ø¹ÙŠØ§Ø¯Ø© Ø¨Ø§Ø´ Ø¯ÙŠØ± ØªØ³Øª Ø¯ Ø§Ù„Ø³Ù…Ø¹ (audiogramme) Ø¯ Ø¹Ø§Ø¬Ù„ Ù‚Ø¨Ù„ Ù…Ø§ ÙŠØªÙØ§Ù‚Ù… Ø§Ù„Ø®Ø·Ø±.'
    },
    summary: 'Le bruit au fond frÃ´le 115dB. ProtÃ©gez-vous obligatoirement avec des bouchons Earsoft et utilisez la double protection lors de la foration pneumatique face au risque de surditÃ© irrÃ©versible.',
    technology: [
      'Bouchons d\'oreilles en mousse haute attÃ©nuation (ex: Earsoft).',
      'Casques antibruit passifs et actifs haute performance.',
      'Mesureurs de dosimÃ©trie acoustique portatifs pour mineurs.'
    ],
    laws: [
      'Tableau des maladies professionnelles marocaines (Maladie nÂ° 33 : SurditÃ©).',
      'DÃ©cret relatif Ã  la limitation des pollutions par bruit industriel.'
    ],
    criticalRisks: [
      { title: 'DÃ©passement du seuil critique', description: 'Atteinte organique des cellules de Corti par exposition prolongÃ©e Ã  plus de 85dB.' },
      { title: 'InvisibilitÃ© et absence de douleur', description: 'Aggravation sournoise de l\'atteinte par absence de signaux douloureux directs.' },
      { title: 'DÃ©faut de vigilance auditive fond', description: 'IncapacitÃ© d\'entendre les alarmes ou signaux de gÃ©ologie mouvante (crÃ©pitements de la roche).' }
    ],
    goldenRules: [
      'Port obligatoire de bouchons d\'oreilles dÃ¨s l\'accÃ¨s au puits ou Ã  la descenderie.',
      'Double protection auditive obligatoire lors de la conduite ou de la foration active.',
      'ContrÃ´le audiomÃ©trique semestriel pour tous les mineurs exposÃ©s au fond.'
    ],
    didYouKnow: 'La surditÃ© professionnelle dÃ©truit de maniÃ¨re dÃ©finitive les cellules ciliÃ©es de l\'oreille interne. Une fois abÃ®mÃ©es, ces cellules ne se rÃ©gÃ©nÃ¨rent jamais, d\'oÃ¹ le caractÃ¨re irrÃ©versible de cette pathologie.',
    legalBaseIds: ['L1', 'L3'],
    quiz: [
      { question: 'Quel est le niveau sonore moyen atteint sous couronne lors de la foration pneumatique au fond ?', options: ['Environ 60dB (bruit d\'un bureau)', 'Environ 85dB', 'Plus de 115dB, hautement destructeur pour l\'audition'], correctAnswer: 2 },
      { question: 'Quelle est la rÃ¨gle d\'or d\'Hydromines concernant l\'Ã©quipement de protection auditive ?', options: ['Bouchons d\'oreilles Earsoft obligatoires dÃ¨s l\'entrÃ©e au fond et double protection (bouchons + casque) lors de la foration', 'Pas d\'EPI obligatoire si on travaille vite', 'Uniquement des gants de protection'], correctAnswer: 0 },
      { question: 'Pourquoi le mineur sous-estime-t-il souvent le risque de surditÃ© professionnelle ?', options: ['Parce que la perte auditive est progressive et totalement indolore au dÃ©but', 'Parce que l\'ouÃ¯e s\'amÃ©liore avec l\'Ã¢ge', 'Parce que le fond est silencieux'], correctAnswer: 0 },
      { question: 'Quelles sont les rÃ©percussions de la surditÃ© professionnelle dans la via quotidienne ?', options: ['Aucun impact notable', 'Une perte de socialisation et ne plus pouvoir entendre correctement ses propres enfants parler', 'Une meilleure concentration professionnelle'], correctAnswer: 1 },
      { question: 'Ã€ partir de quel niveau d\'exposition sonore rÃ©pÃ©tÃ©e sur 8h l\'audition est-elle mÃ©dicalement en danger ?', options: ['Ã€ partir de 10dB', 'Ã€ partir de 50dB', 'DÃ¨s 85dB d\'exposition continue de 8h'], correctAnswer: 2 }
    ],
    sites: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
    duree: 10
  }
];

import { Site } from '../types';

const SITE_MAPPING: Record<string, Site[]> = {
  ET1: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET2: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET3: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET4: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET5: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET6: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET7: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET8: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET9: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET10: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET11: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET12: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET13: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET14: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET15: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET16: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET17: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET18: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET19: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET20: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET21: ['BOU-AZZER', 'OUANSIMI'],
  ET22: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET23: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'],
  ET24: ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER']
};

const DUREE_MAPPING: Record<string, number> = {
  ET1: 10,
  ET2: 10,
  ET3: 10,
  ET4: 10,
  ET5: 10,
  ET6: 10,
  ET7: 10,
  ET8: 10,
  ET9: 10,
  ET10: 10,
  ET11: 10,
  ET12: 10,
  ET13: 10,
  ET14: 10,
  ET15: 10,
  ET16: 10,
  ET17: 10,
  ET18: 10,
  ET19: 10,
  ET20: 10,
  ET21: 15,
  ET22: 15,
  ET23: 10,
  ET24: 10
};

export const ENRICHED_THEMES: EnrichedSafetyTheme[] = BASE_THEMES.map(theme => {
  return {
    ...theme,
    sites: theme.sites || SITE_MAPPING[theme.id] || [],
    duree: theme.duree || DUREE_MAPPING[theme.id] || 10
  };
});

export const SAFETY_FLASHES: SafetyFlash[] = [
  {
    id: 'F_VIGIL',
    theme: 'Vigilance PartagÃ©e',
    priority: 'Haute',
    risk: 'CÃ©citÃ© attentionnelle individuelle (habitude).',
    consequence: 'Incident touchant le collÃ¨gue qui "n\'a pas vu le danger".',
    action: 'Je surveille mon collÃ¨gue comme je me surveille moi-mÃªme. Si je vois un comportement Ã  risque, j\'interviens avec bienveillance. Accepter la critique d\'un collÃ¨gue sur sa propre sÃ©curitÃ© est une preuve de professionnalisme.',
    controlPoint: 'Nombre d\'interventions bienveillantes signalÃ©es en fin de poste.'
  },
  {
    id: 'F1',
    theme: 'Chute de Blocs',
    priority: 'CRITIQUE',
    risk: 'InstabilitÃ© de la couronne ou des parements.',
    consequence: 'Ã‰boulement, blessures graves, dÃ©cÃ¨s, destruction d\'engins.',
    action: 'Technique de purge systÃ©matique. Toujours travailler sous terrain soutenu. Identifier les sons "creux".',
    controlPoint: 'VÃ©rification visuelle des mailles de boulonnage et absence de blocs instables (Ã©caillage).'
  },
  {
    id: 'F2',
    theme: 'Ã‰clatement Conduites PEHD',
    priority: 'Haute',
    risk: 'Pression hydraulique ou pneumatique Ã©levÃ©e.',
    consequence: 'Projection de dÃ©bris, coup de fouet de la conduite, inondation locale.',
    action: 'Installation d\'Ã©lingues anti-fouet aux raccords. Inspection des soudures.',
    controlPoint: 'PrÃ©sence et tension des cÃ¢bles de sÃ©curitÃ© (Ã©lingues) sur chaque jonction.'
  },
  {
    id: 'F3',
    theme: 'Manutention Manuelle',
    priority: 'Moyenne',
    risk: 'Postures contraignantes en milieu confinÃ© (bas de plafond).',
    consequence: 'Lumbago, TMS (Trouble Musculo-Squelettique), hernie discale.',
    action: 'Plier les genoux, garder le dos droit. Utiliser des palans ou bras de levage si > 25kg.',
    controlPoint: 'Utilisation effective des aides mÃ©caniques pour les charges lourdes.'
  },
  {
    id: 'F4',
    theme: 'Circulation des Engins',
    priority: 'Haute',
    risk: 'Collision engin/piÃ©ton ou engin/engin.',
    consequence: 'Ã‰crasement, collisions frontales en rampe.',
    action: 'Respect des zones d\'exclusion. Signalisation sonore et lumineuse obligatoire.',
    controlPoint: 'Fonctionnement des gyrophares et avertisseurs de recul sur LHD et camions.'
  },
  {
    id: 'F5',
    theme: 'AÃ©rage et Gaz',
    priority: 'CRITIQUE',
    risk: 'Accumulation de gaz toxiques (CO, NO2) aprÃ¨s tir.',
    consequence: 'Asphyxie, intoxication grave collective.',
    action: 'Attente du temps de purge des fumÃ©es. ContrÃ´le detector avant rÃ©intÃ©gration.',
    controlPoint: 'Mesures de gaz conformes aux seuils (CO < 50ppm) avant accÃ¨s au front.'
  },
  {
    id: 'F6',
    theme: 'Risque Ã‰lectrique',
    priority: 'Haute',
    risk: 'Contact direct/indirect en milieu humide.',
    consequence: 'Ã‰lectrisation, Ã©lectrocution, incendie.',
    action: 'Verrouillage et consignation (LOTO). Utilisation de coffrets IP67.',
    controlPoint: 'Cadenassage effectif des sources d\'Ã©nergie avant toute intervention.'
  },
  {
    id: 'F7',
    theme: 'Utilisation des Explosifs',
    priority: 'CRITIQUE',
    risk: 'Explosion accidentelle ou projection de roches.',
    consequence: 'DÃ©cÃ¨s multiple, dommages structurels majeurs.',
    action: 'SÃ©curisation stricte du pÃ©rimÃ¨tre. Comptage des dÃ©tonations.',
    controlPoint: 'Ã‰vacuation totale de la zone d\'influence validÃ©e par le boutefeu.'
  }
];

export const SAFETY_TOOLS: SafetyToolTemplate[] = [
  {
    id: 'T1',
    type: 'Take 5',
    title: 'La Minute de SÃ©curitÃ© (Take 5)',
    description: '5 questions rapides avant de dÃ©marrer toute tÃ¢che.',
    content: [
      'Est-ce que je comprends bien la tÃ¢che Ã  accomplir ?',
      'Ai-je les EPI et les outils appropriÃ©s pour ce travail ?',
      'Le terrain est-il purgÃ© et soutenu convenablement ?',
      'Existe-t-il un risque pour mes collÃ¨gues Ã  proximitÃ© ?',
      'En cas d\'urgence, est-ce que je connais l\'issue de secours ?'
    ]
  },
  {
    id: 'T2',
    type: 'Toolbox Meeting',
    title: 'ModÃ¨le de Causerie (5 min)',
    description: 'Structure pour animer un briefing de dÃ©but de poste.',
    content: [
      'Flash sÃ©curitÃ© : Retour sur un incident rÃ©cent ou quasi-accident.',
      'ThÃ¨me du jour : Focus sur une rÃ¨gle d\'or (ex: circulation).',
      'Objectifs : TÃ¢ches Ã  rÃ©aliser et risques associÃ©s.',
      'Dialogue : Questions des mineurs sur les conditions de terrain.',
      'Engagement : Rappel de la tolÃ©rance zÃ©ro pour les manquements.'
    ]
  },
  {
    id: 'T3',
    type: 'VGP Checklist',
    title: 'Check-list Critique VGP (Engins)',
    description: 'Points critiques Ã  vÃ©rifier sur un engin de fond.',
    content: [
      'SystÃ¨me de freinage automatique et de service.',
      'Direction et articulations du chÃ¢ssis.',
      'SystÃ¨me anti-incendie (Ansul) fonctionnel.',
      'Ã‰clairage avant/arriÃ¨re et gyrophares.',
      'Ã‰tat des pneumatiques (coupures, pression).'
    ]
  }
];
