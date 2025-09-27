import sql from "@/app/api/utils/sql";

// GET - List all active exchange rates
export async function GET() {
  try {
    const rates = await sql`
      SELECT 
        id,
        from_currency,
        to_currency,
        rate,
        fee_percent,
        fixed_fee,
        change_amount,
        change_percent,
        last_updated
      FROM exchange_rates 
      WHERE is_active = true 
      ORDER BY from_currency, to_currency
    `;

    return Response.json(rates);
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    return Response.json({ error: 'Failed to fetch exchange rates' }, { status: 500 });
  }
}

// POST - Create new exchange rate
export async function POST(request) {
  try {
    const {
      from_currency,
      to_currency,
      rate,
      fee_percent,
      fixed_fee,
      change_amount = 0,
      change_percent = 0
    } = await request.json();

    if (!from_currency || !to_currency || !rate || fee_percent === undefined || fixed_fee === undefined) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [newRate] = await sql`
      INSERT INTO exchange_rates (
        from_currency, 
        to_currency, 
        rate, 
        fee_percent, 
        fixed_fee, 
        change_amount, 
        change_percent
      )
      VALUES (
        ${from_currency}, 
        ${to_currency}, 
        ${rate}, 
        ${fee_percent}, 
        ${fixed_fee}, 
        ${change_amount}, 
        ${change_percent}
      )
      RETURNING *
    `;

    return Response.json(newRate);
  } catch (error) {
    console.error('Error creating exchange rate:', error);
    return Response.json({ error: 'Failed to create exchange rate' }, { status: 500 });
  }
}

// PUT - Update exchange rate
export async function PUT(request) {
  try {
    const {
      id,
      from_currency,
      to_currency,
      rate,
      fee_percent,
      fixed_fee,
      change_amount,
      change_percent,
      is_active
    } = await request.json();

    if (!id) {
      return Response.json({ error: 'ID is required' }, { status: 400 });
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    if (from_currency !== undefined) {
      updateFields.push(`from_currency = $${paramCounter}`);
      values.push(from_currency);
      paramCounter++;
    }
    if (to_currency !== undefined) {
      updateFields.push(`to_currency = $${paramCounter}`);
      values.push(to_currency);
      paramCounter++;
    }
    if (rate !== undefined) {
      updateFields.push(`rate = $${paramCounter}`);
      values.push(rate);
      paramCounter++;
    }
    if (fee_percent !== undefined) {
      updateFields.push(`fee_percent = $${paramCounter}`);
      values.push(fee_percent);
      paramCounter++;
    }
    if (fixed_fee !== undefined) {
      updateFields.push(`fixed_fee = $${paramCounter}`);
      values.push(fixed_fee);
      paramCounter++;
    }
    if (change_amount !== undefined) {
      updateFields.push(`change_amount = $${paramCounter}`);
      values.push(change_amount);
      paramCounter++;
    }
    if (change_percent !== undefined) {
      updateFields.push(`change_percent = $${paramCounter}`);
      values.push(change_percent);
      paramCounter++;
    }
    if (is_active !== undefined) {
      updateFields.push(`is_active = $${paramCounter}`);
      values.push(is_active);
      paramCounter++;
    }

    updateFields.push(`last_updated = CURRENT_TIMESTAMP`);

    if (updateFields.length === 1) {
      return Response.json({ error: 'No fields to update' }, { status: 400 });
    }

    values.push(id);
    const queryString = `
      UPDATE exchange_rates 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCounter}
      RETURNING *
    `;

    const [updatedRate] = await sql(queryString, values);

    if (!updatedRate) {
      return Response.json({ error: 'Exchange rate not found' }, { status: 404 });
    }

    return Response.json(updatedRate);
  } catch (error) {
    console.error('Error updating exchange rate:', error);
    return Response.json({ error: 'Failed to update exchange rate' }, { status: 500 });
  }
}