const { requireAuth } = require('./utils/auth');
const { query } = require('./utils/db');

exports.handler = async (event) => {
  const authError = requireAuth(event);
  if (authError) return authError;

  try {
    // Marquer automatiquement en retard les maintenances passées non faites
    await query(
      `update maintenances set statut = 'retard'
       where statut = 'a_venir' and date_prevue < current_date`
    );

    const [echoCount, etabCount, contratsActifs, alertes48h, retards] = await Promise.all([
      query(`select count(*)::int as n from echographes`),
      query(`select count(*)::int as n from etablissements`),
      query(`select count(*)::int as n from contrats where statut = 'actif'`),
      query(
        `select m.id, m.date_prevue, m.numero_visite, c.type_contrat,
                e.marque, e.type_appareil, e.numero_serie, et.nom as etablissement_nom
         from maintenances m
         join contrats c on c.id = m.contrat_id
         join echographes e on e.id = c.echographe_id
         join etablissements et on et.id = e.etablissement_id
         where m.statut = 'a_venir'
           and m.date_prevue between current_date and current_date + interval '2 days'
         order by m.date_prevue asc`
      ),
      query(
        `select m.id, m.date_prevue, m.numero_visite, c.type_contrat,
                e.marque, e.type_appareil, e.numero_serie, et.nom as etablissement_nom
         from maintenances m
         join contrats c on c.id = m.contrat_id
         join echographes e on e.id = c.echographe_id
         join etablissements et on et.id = e.etablissement_id
         where m.statut = 'retard'
         order by m.date_prevue asc`
      ),
    ]);

    return {
      statusCode: 200,
      body: JSON.stringify({
        stats: {
          echographes: echoCount.rows[0].n,
          etablissements: etabCount.rows[0].n,
          contrats_actifs: contratsActifs.rows[0].n,
        },
        alertes_48h: alertes48h.rows,
        retards: retards.rows,
      }),
    };
  } catch (e) {
    console.error('ERREUR FONCTION:', e);
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
