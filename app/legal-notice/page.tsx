import Link from "next/link";

export const metadata = { title: "Mentions légales | Social Network" };

export default function LegalNoticePage() {
  return (
    <main className="min-h-screen bg-kelo-background px-4 py-10 text-kelo-text sm:px-6">
      <article className="mx-auto max-w-4xl rounded-3xl border border-kelo-border bg-white p-6 shadow-kelo sm:p-10">
        <Link href="/" className="text-sm font-bold text-kelo-primary hover:underline">← Retour à l’accueil</Link>
        <h1 className="mt-6 text-3xl font-black sm:text-4xl">Mentions légales</h1>
        <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Modèle à compléter par l’exploitant de cette instance avant toute publication.
        </p>
        <div className="mt-8 space-y-8 leading-7">
          <section>
            <h2 className="text-xl font-extrabold">1. Éditeur</h2>
            <p className="mt-3">Nom ou raison sociale : [à compléter].</p>
            <p>Pays et adresse professionnelle : [à compléter].</p>
            <p>Numéro d’entreprise, le cas échéant : [à compléter].</p>
            <p>E-mail de contact : [à compléter].</p>
            <p>Site : [URL de cette instance].</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">2. Hébergement</h2>
            <p className="mt-3">Hébergeur de l’application : [nom et coordonnées à compléter].</p>
            <p>Hébergeur du PDS, le cas échéant : [nom et coordonnées à compléter].</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">3. AT Protocol et services tiers</h2>
            <p className="mt-3">Cette application utilise AT Protocol. Les PDS, AppViews et autres services tiers éventuellement utilisés peuvent être exploités par des opérateurs indépendants et soumis à leurs propres conditions.</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">4. Propriété intellectuelle</h2>
            <p className="mt-3">Le code source de cette base est distribué selon la licence publiée à la racine du dépôt. Les marques, logos, contenus et ressources de tiers restent soumis aux droits et licences de leurs titulaires.</p>
            <p className="mt-3">Chaque instance dérivée doit utiliser un nom et une identité visuelle qui lui sont propres et ne doit pas laisser croire qu’elle est officielle ou soutenue par le projet d’origine.</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">5. Contenus des utilisateurs</h2>
            <p className="mt-3">Les utilisateurs restent responsables des contenus qu’ils publient. La présence d’un contenu sur cette instance ne signifie pas que l’exploitant en est l’auteur ou en revendique la propriété.</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">6. Disponibilité et responsabilité</h2>
            <p className="mt-3">L’exploitant doit adapter cette section à son service, à ses prestataires et à la législation applicable. Aucune disposition ne vise à exclure une responsabilité qui ne peut légalement l’être.</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">7. Contact</h2>
            <p className="mt-3">[Nom ou raison sociale de l’exploitant] — [adresse professionnelle] — [adresse e-mail de contact].</p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">8. Autres documents</h2>
            <p className="mt-3">Consultez également les Conditions d’utilisation, la Politique de confidentialité, la Politique relative aux cookies, les Règles de la communauté et la Politique de vérification et de certifications.</p>
          </section>
        </div>
      </article>
    </main>
  );
}
