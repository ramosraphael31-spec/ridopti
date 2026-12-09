import Link from "next/link";
import type { ReactNode } from "react";
import { CountryLaw, LawOverview } from "./law";

/**
 * Guides d'achat (contenu éditorial, indépendant des flux marchands).
 * Règle : pas de prix ni de modèle précis tant que le comparateur n'est pas ouvert ;
 * uniquement des repères durables (normes, réglementation, usage, taille).
 * Toute affirmation réglementaire doit rester vérifiable (Code de la route, normes EN/ECE).
 * Le site est lu en France, Belgique et Suisse (puis Espagne, Allemagne, Italie) : la loi se présente
 * pays par pays via src/content/law.tsx, jamais « en France » seulement.
 */
export type Guide = {
  slug: string;
  title: string;
  /** Titre court pour les cartes. */
  short: string;
  description: string;
  category: string;
  minutes: number;
  updated: string; // AAAA-MM-JJ
  keyPoints: string[];
  body: () => ReactNode;
};

export const GUIDES: Guide[] = [
  {
    slug: "equipement-moto-obligatoire-par-pays",
    title: "Équipement moto obligatoire : la loi en France, Belgique, Suisse, Espagne, Allemagne et Italie",
    short: "Équipement obligatoire, pays par pays",
    description:
      "Casque, gants, veste, pantalon, bottes, dorsale : ce que la loi impose à moto en France, en Belgique, en Suisse, en Espagne, en Allemagne et en Italie, et ce qui change quand tu passes la frontière.",
    category: "Réglementation",
    minutes: 5,
    updated: "2026-12-09",
    keyPoints: [
      "Le casque homologué est obligatoire partout, conducteur et passager.",
      "Les gants : obligatoires en France et en Belgique, sur route en Espagne, pas en Suisse ni en Allemagne.",
      "La Belgique est la plus exigeante : gants, veste, pantalon long et bottes.",
      "En voyage, c'est la loi du pays traversé qui s'applique, pas celle de ton pays.",
    ],
    body: () => (
      <>
        <p>
          Les règles sur l&apos;équipement moto ne sont pas les mêmes d&apos;un pays à l&apos;autre, même entre voisins. Et quand tu
          passes la frontière, c&apos;est la loi du pays où tu roules qui s&apos;applique. Voici l&apos;essentiel, pays par pays.
        </p>
        <LawOverview />
        <h2>Le casque</h2>
        <CountryLaw item="casque" />
        <h2>Les gants</h2>
        <CountryLaw item="gants" />
        <h2>Veste et pantalon</h2>
        <p>Seule la Belgique les impose : une veste à manches longues et un pantalon long, ou une combinaison.</p>
        <CountryLaw item="veste" />
        <h2>Les bottes</h2>
        <CountryLaw item="bottes" />
        <h2>La dorsale</h2>
        <CountryLaw item="dorsale" />
        <h2>Obligatoire ou pas, la protection compte</h2>
        <p>
          La loi fixe un minimum. En cas de chute, un blouson certifié EN 17092, des bottes EN 13634 et une dorsale EN 1621-2 font
          la différence, et certains assureurs réduisent leurs indemnités quand l&apos;équipement manquait. Pour choisir chaque pièce,
          lis nos guides <Link href="/guides/comment-choisir-son-casque-moto">casque</Link>,{" "}
          <Link href="/guides/gants-moto-obligatoires-comment-choisir">gants</Link>,{" "}
          <Link href="/guides/blouson-moto-norme-en-17092">blouson</Link>,{" "}
          <Link href="/guides/bottes-moto-norme-en-13634">bottes</Link> et{" "}
          <Link href="/guides/dorsale-moto-airbag-niveaux-de-protection">dorsale</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "comment-choisir-son-casque-moto",
    title: "Comment choisir son casque moto : type, homologation, taille",
    short: "Choisir son casque moto",
    description:
      "Intégral, modulable, jet ou cross ? Homologation ECE 22.05 et 22.06, prise de mesure, essayage, note SHARP : tout ce qu'il faut vérifier avant d'acheter un casque moto.",
    category: "Casques",
    minutes: 7,
    updated: "2026-12-09",
    keyPoints: [
      "Le type de casque se choisit d'après ta pratique, pas d'après le look.",
      "Étiquette ECE 22.05 ou 22.06 cousue sur la jugulaire : sans elle, le casque n'est pas homologué.",
      "Un casque bien ajusté serre les joues sans point de pression sur le front.",
      "Après une chute ou un choc, on le remplace, même sans dégât visible.",
    ],
    body: () => (
      <>
        <p>
          Le casque est le seul équipement qui te protège la tête. C&apos;est aussi celui qu&apos;on choisit le plus souvent sur la
          couleur. Voici dans l&apos;ordre ce qui compte vraiment.
        </p>
        <h2>1. Le type de casque, selon ta pratique</h2>
        <ul>
          <li>
            <strong>Intégral</strong> : mentonnière fixe, c&apos;est la protection la plus complète. Le bon choix par défaut, pour la
            route, le sportif et le quotidien.
          </li>
          <li>
            <strong>Modulable</strong> : la mentonnière se relève. Pratique en ville, au péage ou en voyage, mais plus lourd et plus
            complexe. Pour rouler mentonnière relevée, le casque doit porter la double homologation <strong>P/J</strong>.
          </li>
          <li>
            <strong>Jet</strong> : ouvert, léger et frais, mais il ne protège ni le menton ni le bas du visage. À réserver aux
            trajets urbains à vitesse modérée.
          </li>
          <li>
            <strong>Cross et adventure</strong> : visière, grande ouverture pour le masque. Les versions « adventure » ajoutent un
            écran pour la route.
          </li>
        </ul>
        <h2>2. L&apos;homologation : non négociable</h2>
        <p>
          Le casque est obligatoire et doit être homologué dans tous les pays d&apos;Europe. Vérifie l&apos;étiquette cousue sur la
          jugulaire :{" "}
          <strong>ECE 22.05</strong> ou <strong>ECE 22.06</strong>. La 22.06, plus récente, ajoute des tests d&apos;impact à
          plusieurs vitesses, des tests de chocs obliques (rotation) et des contrôles sur l&apos;écran et les accessoires. À budget
          équivalent, privilégie un casque 22.06.
        </p>
        <p>
          Les <strong>autocollants rétroréfléchissants</strong> (avant, arrière et sur chaque côté) sont une exigence{" "}
          <strong>française</strong>. Elle s&apos;applique aussi aux motards belges, suisses ou espagnols qui roulent en France :
          si tu passes la frontière, colle-les. Ailleurs, ils ne sont pas exigés.
        </p>
        <h2>Ce que dit la loi selon le pays</h2>
        <CountryLaw item="casque" />
        <h2>3. La taille : mesure, puis essaie</h2>
        <ul>
          <li>Mesure ton tour de tête au mètre ruban, juste au-dessus des sourcils et des oreilles.</li>
          <li>Prends la taille du fabricant correspondante : les grilles varient d&apos;une marque à l&apos;autre.</li>
          <li>
            À l&apos;essayage, le casque doit <strong>serrer les joues</strong>, sans point de pression sur le front ou les tempes.
            Garde-le cinq minutes.
          </li>
          <li>Jugulaire fermée, bouge la tête : le casque ne doit pas tourner ni basculer vers l&apos;avant.</li>
          <li>Les mousses se tassent à l&apos;usage : entre deux tailles, prends la plus ajustée.</li>
        </ul>
        <h2>4. Le confort sur la durée</h2>
        <p>
          Poids, ventilation et bruit font la différence au-delà d&apos;une heure de route. Quelques centaines de grammes en moins se
          sentent sur la nuque. Un écran compatible <strong>Pinlock</strong> (double écran anti-buée) est presque indispensable
          pour rouler toute l&apos;année. Le pare-soleil intégré évite de changer d&apos;écran. Un écran teinté s&apos;utilise de jour
          uniquement.
        </p>
        <h2>5. Comparer la protection : la note SHARP</h2>
        <p>
          SHARP est un programme britannique indépendant qui fait des crash-tests sur des casques du commerce et les note de 1 à 5
          étoiles. Tous les modèles ne sont pas testés, mais quand une note existe, c&apos;est un bon moyen de départager deux casques
          de même prix.
        </p>
        <h2>6. Quand le remplacer</h2>
        <p>
          Après <strong>toute chute ou tout choc</strong>, même sans dégât visible : le polystyrène interne absorbe l&apos;énergie
          une seule fois. Sans incident, la plupart des fabricants recommandent de le changer au bout de cinq ans environ.
        </p>
      </>
    ),
  },
  {
    slug: "gants-moto-obligatoires-comment-choisir",
    title: "Gants moto : ce qu'impose la loi et comment bien les choisir",
    short: "Bien choisir ses gants moto",
    description:
      "Gants moto obligatoires en France, en Belgique et sur route en Espagne : la loi pays par pays, la norme EN 13594, les niveaux 1 et 2, gants été ou hiver et bonne taille.",
    category: "Gants",
    minutes: 5,
    updated: "2026-12-09",
    keyPoints: [
      "Obligatoires en France et en Belgique, et sur route en Espagne depuis octobre 2026 : conducteur comme passager.",
      "Vérifie le marquage CE et la norme EN 13594, niveau 1 ou 2 (2 = plus protecteur).",
      "Un gant par saison : été aéré, hiver imperméable, mi-saison entre les deux.",
      "Les doigts ne touchent pas le bout du gant, et le gant ne peut pas s'arracher du poignet.",
    ],
    body: () => (
      <>
        <h2>Ce que dit la loi selon le pays</h2>
        <p>
          En <strong>France</strong>, depuis le <strong>20 novembre 2016</strong>, les gants certifiés CE sont obligatoires pour le
          conducteur et le passager d&apos;une moto, d&apos;un scooter, d&apos;un cyclomoteur et des tricycles ou quadricycles à moteur
          non carrossés. Les règles changent d&apos;un pays à l&apos;autre, et elles s&apos;appliquent aussi aux motards étrangers :
          en voyage, c&apos;est la loi du pays traversé qui compte.
        </p>
        <CountryLaw item="gants" />
        <h2>La norme EN 13594</h2>
        <p>
          Un vrai gant moto porte le <strong>marquage CE</strong> et la référence à la norme <strong>EN 13594</strong>, avec un
          niveau de performance : <strong>1</strong> (usage courant) ou <strong>2</strong> (résistance supérieure à
          l&apos;abrasion, à la coupure et à l&apos;arrachement). La mention <strong>KP</strong> signale une protection des
          articulations testée.
        </p>
        <h2>Un gant par saison</h2>
        <ul>
          <li>
            <strong>Été</strong> : cuir perforé ou textile aéré, coques aux articulations. Ne sacrifie pas la protection de la
            paume : c&apos;est elle qui touche le sol en premier.
          </li>
          <li>
            <strong>Mi-saison</strong> : le compromis, souvent avec une membrane coupe-vent.
          </li>
          <li>
            <strong>Hiver</strong> : membrane imperméable, isolation, manchette longue. Les gants chauffants changent la vie si tu
            roules tous les jours.
          </li>
          <li>
            <strong>Sport</strong> : manchette longue, renforts rigides, doigts précourbés.
          </li>
        </ul>
        <h2>Trouver la bonne taille</h2>
        <ul>
          <li>Mesure le tour de ta main au niveau des jointures, pouce exclu, et compare à la grille du fabricant.</li>
          <li>Poing fermé, le gant ne doit pas tirer. Main ouverte, le bout des doigts ne doit pas toucher le fond.</li>
          <li>Ferme la sangle du poignet : tu ne dois pas pouvoir retirer le gant sans l&apos;ouvrir.</li>
          <li>
            Manchette courte sous la manche du blouson, manchette longue par-dessus. Sous la pluie, glisse la manchette sous la
            manche pour que l&apos;eau ne coule pas dans le gant.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: "blouson-moto-norme-en-17092",
    title: "Blouson moto : comprendre la norme EN 17092 et choisir été ou hiver",
    short: "Blouson moto et norme EN 17092",
    description:
      "Classes AAA, AA, A, B et C de la norme EN 17092, protections EN 1621-1, cuir ou textile, été ou hiver : comment choisir un blouson moto qui protège vraiment.",
    category: "Blousons",
    minutes: 6,
    updated: "2026-12-09",
    keyPoints: [
      "Obligatoire en Belgique (veste à manches longues), facultatif ailleurs, mais c'est lui qui encaisse la glissade.",
      "La classe EN 17092 (AAA à C) indique le niveau de protection du vêtement.",
      "Coudières et épaulières EN 1621-1 : niveau 2 plus protecteur que niveau 1.",
      "Essaie-le en position de conduite, bras tendus.",
    ],
    body: () => (
      <>
        <p>
          Seule la Belgique impose une veste à manches longues et un pantalon long, sans exiger de norme. Partout ailleurs, le
          blouson est facultatif. Mais en cas de chute, c&apos;est lui qui frotte sur le bitume. Un vrai blouson moto se reconnaît à
          son étiquette, pas à son look.
        </p>
        <CountryLaw item="veste" />
        <h2>La norme EN 17092, classe par classe</h2>
        <ul>
          <li><strong>AAA</strong> : protection maximale (abrasion, coutures, déchirure, protections d&apos;impact). Sportif, piste, grande route.</li>
          <li><strong>AA</strong> : très bon niveau, typique du touring.</li>
          <li><strong>A</strong> : niveau de base avec protections d&apos;impact, orienté ville.</li>
          <li><strong>B</strong> : même résistance que A, mais sans protections d&apos;impact exigées.</li>
          <li><strong>C</strong> : vêtement porte-protections (sous-veste à coques), sans résistance à l&apos;abrasion.</li>
        </ul>
        <h2>Les protections</h2>
        <p>
          Coudières et épaulières suivent la norme <strong>EN 1621-1</strong>, en <strong>niveau 1</strong> ou{" "}
          <strong>niveau 2</strong> (qui transmet moins d&apos;énergie). Beaucoup de blousons ont une poche dorsale vide ou garnie
          d&apos;une simple mousse : une vraie dorsale est certifiée EN 1621-2 (voir notre guide dorsale).
        </p>
        <h2>Cuir ou textile ?</h2>
        <ul>
          <li><strong>Cuir</strong> : excellente résistance à l&apos;abrasion, bon maintien, mais chaud et peu imperméable.</li>
          <li>
            <strong>Textile</strong> : polyvalent, souvent avec membrane imperméable et doublure thermique amovible, poches et
            ventilations.
          </li>
        </ul>
        <h2>Été, hiver ou quatre saisons</h2>
        <p>
          Un blouson <strong>été</strong> (mesh ou cuir perforé) garde ses protections : l&apos;air passe, pas le bitume. Un blouson{" "}
          <strong>hiver</strong> mise sur la membrane et la doublure. Un <strong>quatre saisons</strong> combine les deux avec des
          éléments amovibles : c&apos;est le bon choix pour un seul blouson.
        </p>
        <h2>L&apos;essayage</h2>
        <ul>
          <li>Mets-toi en position de conduite, bras tendus : les manches doivent couvrir les poignets et le bas du dos rester couvert.</li>
          <li>Les coudières doivent rester sur le coude, bras plié comme bras tendu.</li>
          <li>Prévois la place d&apos;une couche chaude en hiver, sans que le blouson flotte en été.</li>
          <li>Couleurs claires et bandes réfléchissantes : être vu, c&apos;est aussi de la sécurité.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "dorsale-moto-airbag-niveaux-de-protection",
    title: "Dorsale et airbag moto : niveaux de protection et bon choix",
    short: "Dorsale et airbag moto",
    description:
      "Dorsale EN 1621-2 niveau 1 ou 2, insert ou dorsale indépendante, gilet airbag filaire ou électronique : comment protéger ton dos à moto.",
    category: "Dorsales",
    minutes: 5,
    updated: "2026-12-09",
    keyPoints: [
      "Une vraie dorsale est certifiée EN 1621-2, niveau 1 ou 2.",
      "Le niveau 2 transmet deux fois moins de force que le niveau 1.",
      "La longueur se mesure assis en position de conduite.",
      "L'airbag complète les protections, il ne les remplace pas.",
      "Facultative partout aujourd'hui. L'Italie prépare une obligation sur autoroute.",
    ],
    body: () => (
      <>
        <h2>La norme EN 1621-2</h2>
        <p>
          Une dorsale moto se teste en mesurant la force transmise lors d&apos;un impact. En <strong>niveau 1</strong>, la force
          moyenne transmise ne doit pas dépasser 18 kN. En <strong>niveau 2</strong>, 9 kN : deux fois moins. Si tu as le choix,
          prends un niveau 2.
        </p>
        <p>
          Attention à la plaque de mousse livrée dans la poche de nombreux blousons : sans la mention EN 1621-2, ce n&apos;est pas
          une dorsale.
        </p>
        <h2>Insert ou dorsale indépendante ?</h2>
        <ul>
          <li>
            <strong>Insert</strong> : se glisse dans la poche du blouson. Discret, mais il couvre moins et peut bouger.
          </li>
          <li>
            <strong>Dorsale indépendante</strong> : bretelles et ceinture lombaire, elle reste en place et couvre mieux la colonne.
          </li>
          <li>
            <strong>Gilet de protection</strong> : dorsale et souvent protection thoracique (EN 1621-3) dans un seul vêtement.
          </li>
        </ul>
        <h2>La bonne longueur</h2>
        <p>
          Assis en position de conduite, mesure du bas de la nuque au haut du bassin. La dorsale ne doit ni toucher le casque
          quand tu lèves la tête, ni buter sur la selle.
        </p>
        <h2>Et l&apos;airbag ?</h2>
        <p>
          Les gilets et vestes airbag se référencent à la norme <strong>EN 1621-4</strong>. Deux familles :
        </p>
        <ul>
          <li>
            <strong>Filaire</strong> : un câble relie le gilet à la moto et déclenche le gonflage quand tu es éjecté. Simple et
            fiable, la cartouche se remplace après déclenchement.
          </li>
          <li>
            <strong>Électronique</strong> : des capteurs détectent la chute, sans câble. Plus réactif sur certaines chutes, mais plus
            cher et parfois lié à un abonnement ou à une révision.
          </li>
        </ul>
        <p>
          Dans tous les cas, l&apos;airbag s&apos;ajoute aux protections : il ne remplace ni le blouson ni les coques. Vérifie
          qu&apos;il se porte bien avec ton blouson (dessus ou dessous, selon le modèle).
        </p>
        <h2>Ce que dit la loi selon le pays</h2>
        <CountryLaw item="dorsale" />
      </>
    ),
  },
  {
    slug: "bottes-moto-norme-en-13634",
    title: "Bottes moto : lire la norme EN 13634 et choisir selon ta pratique",
    short: "Bottes moto et norme EN 13634",
    description:
      "Baskets moto, bottes touring, racing ou adventure : comment lire l'étiquette EN 13634 et choisir des bottes moto qui protègent ton pied et ta cheville.",
    category: "Bottes",
    minutes: 4,
    updated: "2026-12-09",
    keyPoints: [
      "Obligatoires en Belgique (cheville protégée) ; chaussures fermées exigées en Espagne.",
      "Pied et cheville font partie des zones les plus touchées en cas de chute.",
      "L'étiquette EN 13634 note la hauteur de tige, l'abrasion, la coupure et la rigidité transversale.",
      "Plus la tige est haute et rigide, mieux la cheville est tenue.",
      "Une bonne botte moto se marche : essaie-la avec tes chaussettes moto.",
    ],
    body: () => (
      <>
        <p>
          Le pied et la cheville sont parmi les zones les plus souvent blessées. Une basket de ville n&apos;offre ni tenue de
          cheville, ni résistance à l&apos;écrasement. Côté loi, la Belgique impose des bottes ou bottines qui protègent les chevilles,
          et l&apos;Espagne des chaussures fermées.
        </p>
        <CountryLaw item="bottes" />
        <h2>Lire l&apos;étiquette EN 13634</h2>
        <p>Une chaussure moto certifiée affiche quatre niveaux, chacun noté 1 ou 2 (2 = meilleur) :</p>
        <ul>
          <li><strong>Hauteur de tige</strong> : 1 pour une tige basse, 2 pour une tige haute qui couvre la cheville.</li>
          <li><strong>Résistance à l&apos;abrasion</strong>.</li>
          <li><strong>Résistance à la coupure par impact</strong>.</li>
          <li><strong>Rigidité transversale</strong> : la résistance à l&apos;écrasement du pied.</li>
        </ul>
        <h2>Quel type pour quelle pratique ?</h2>
        <ul>
          <li><strong>Baskets et chaussures moto</strong> : look civil, tige basse ou mi-haute. Pour la ville.</li>
          <li><strong>Bottes touring</strong> : mi-hautes ou hautes, souvent imperméables. Pour la route et le voyage.</li>
          <li><strong>Bottes racing</strong> : renforts rigides, sliders, maintien maximal. Pour le sportif et la piste.</li>
          <li><strong>Bottes cross et adventure</strong> : très rigides, pensées pour le tout-terrain.</li>
        </ul>
        <h2>Les détails qui comptent</h2>
        <ul>
          <li>Semelle antidérapante et résistante aux hydrocarbures.</li>
          <li>Protège-sélecteur sur la botte gauche, pour ne pas user la tige.</li>
          <li>Fermeture qui tient : boucles, zip couvert ou système à molette.</li>
          <li>Essaie-les avec tes chaussettes moto et marche : tu dois pouvoir faire quelques pas sans gêne.</li>
        </ul>
      </>
    ),
  },
];

export function findGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug) ?? null;
}

export function formatGuideDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}
