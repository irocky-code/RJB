import sql from "@/app/api/utils/sql";

// GET - Admin dashboard statistics and recent data
export async function GET() {
  try {
    // Get statistics in parallel for better performance
    const [statsResult, recentTransactionsResult, clientVisitsResult] = await sql.transaction([
      // Daily stats
      sql`
        SELECT 
          COUNT(*) as total_transactions,
          COUNT(CASE WHEN DATE(created_at) = CURRENT_DATE THEN 1 END) as daily_transactions,
          COALESCE(SUM(amount), 0) as total_volume,
          COUNT(DISTINCT client_name) as active_clients
        FROM transactions
        WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      `,
      
      // Recent transactions (last 10)
      sql`
        SELECT 
          id,
          client_name,
          amount,
          from_currency,
          to_currency,
          status,
          total_fee,
          created_at
        FROM transactions 
        ORDER BY created_at DESC 
        LIMIT 10
      `,
      
      // Recent client visits (last 10)
      sql`
        SELECT 
          id,
          client_name,
          visit_time,
          purpose,
          status
        FROM client_visits 
        ORDER BY visit_time DESC 
        LIMIT 10
      `
    ]);

    const stats = statsResult[0] || {};
    const recentTransactions = recentTransactionsResult || [];
    const clientVisits = clientVisitsResult || [];

    return Response.json({
      stats: {
        totalTransactions: parseInt(stats.total_transactions) || 0,
        dailyTransactions: parseInt(stats.daily_transactions) || 0,
        totalVolume: parseFloat(stats.total_volume) || 0,
        activeClients: parseInt(stats.active_clients) || 0
      },
      recentTransactions: recentTransactions.map(tx => ({
        id: tx.id,
        clientName: tx.client_name,
        amount: parseFloat(tx.amount),
        fromCurrency: tx.from_currency,
        toCurrency: tx.to_currency,
        status: tx.status,
        fee: parseFloat(tx.total_fee),
        timestamp: tx.created_at
      })),
      clientVisits: clientVisits.map(visit => ({
        id: visit.id,
        clientName: visit.client_name,
        visitTime: visit.visit_time,
        purpose: visit.purpose,
        status: visit.status
      }))
    });

  } catch (error) {
    console.error('Error fetching admin dashboard data:', error);
    return Response.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}