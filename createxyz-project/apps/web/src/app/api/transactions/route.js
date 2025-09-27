import sql from "@/app/api/utils/sql";

// GET - List transactions with optional filtering
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const clientName = url.searchParams.get('client_name');
    const fromDate = url.searchParams.get('from_date');
    const toDate = url.searchParams.get('to_date');
    const limit = parseInt(url.searchParams.get('limit')) || 50;

    // Build dynamic query
    let queryString = `
      SELECT 
        id,
        client_name,
        client_email,
        client_phone,
        from_currency,
        to_currency,
        amount,
        exchange_rate,
        fee_percent,
        fixed_fee,
        total_fee,
        converted_amount,
        status,
        receipt_printed,
        admin_notes,
        created_at,
        updated_at,
        completed_at
      FROM transactions 
      WHERE 1=1
    `;
    const values = [];
    let paramCounter = 1;

    if (status) {
      queryString += ` AND status = $${paramCounter}`;
      values.push(status);
      paramCounter++;
    }

    if (clientName) {
      queryString += ` AND LOWER(client_name) LIKE LOWER($${paramCounter})`;
      values.push(`%${clientName}%`);
      paramCounter++;
    }

    if (fromDate) {
      queryString += ` AND created_at >= $${paramCounter}`;
      values.push(fromDate);
      paramCounter++;
    }

    if (toDate) {
      queryString += ` AND created_at <= $${paramCounter}`;
      values.push(toDate);
      paramCounter++;
    }

    queryString += ` ORDER BY created_at DESC LIMIT $${paramCounter}`;
    values.push(limit);

    const transactions = await sql(queryString, values);

    return Response.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return Response.json({ error: 'Failed to fetch transactions' }, { status: 500 });
  }
}

// POST - Create new transaction
export async function POST(request) {
  try {
    const {
      client_name,
      client_email,
      client_phone,
      from_currency,
      to_currency,
      amount,
      exchange_rate,
      fee_percent,
      fixed_fee,
      admin_notes
    } = await request.json();

    if (!client_name || !from_currency || !to_currency || !amount || !exchange_rate || fee_percent === undefined || fixed_fee === undefined) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Calculate fees and converted amount
    const totalFee = (amount * fee_percent / 100) + fixed_fee;
    const convertedAmount = amount * exchange_rate;

    const [newTransaction] = await sql`
      INSERT INTO transactions (
        client_name,
        client_email,
        client_phone,
        from_currency,
        to_currency,
        amount,
        exchange_rate,
        fee_percent,
        fixed_fee,
        total_fee,
        converted_amount,
        admin_notes
      )
      VALUES (
        ${client_name},
        ${client_email || null},
        ${client_phone || null},
        ${from_currency},
        ${to_currency},
        ${amount},
        ${exchange_rate},
        ${fee_percent},
        ${fixed_fee},
        ${totalFee},
        ${convertedAmount},
        ${admin_notes || null}
      )
      RETURNING *
    `;

    return Response.json(newTransaction);
  } catch (error) {
    console.error('Error creating transaction:', error);
    return Response.json({ error: 'Failed to create transaction' }, { status: 500 });
  }
}

// PUT - Update transaction
export async function PUT(request) {
  try {
    const {
      id,
      status,
      admin_notes,
      receipt_printed,
      receipt_data
    } = await request.json();

    if (!id) {
      return Response.json({ error: 'Transaction ID is required' }, { status: 400 });
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    if (status !== undefined) {
      updateFields.push(`status = $${paramCounter}`);
      values.push(status);
      paramCounter++;

      // Set completed_at if status is completed
      if (status === 'completed') {
        updateFields.push(`completed_at = CURRENT_TIMESTAMP`);
      }
    }

    if (admin_notes !== undefined) {
      updateFields.push(`admin_notes = $${paramCounter}`);
      values.push(admin_notes);
      paramCounter++;
    }

    if (receipt_printed !== undefined) {
      updateFields.push(`receipt_printed = $${paramCounter}`);
      values.push(receipt_printed);
      paramCounter++;
    }

    if (receipt_data !== undefined) {
      updateFields.push(`receipt_data = $${paramCounter}`);
      values.push(JSON.stringify(receipt_data));
      paramCounter++;
    }

    if (updateFields.length === 0) {
      return Response.json({ error: 'No fields to update' }, { status: 400 });
    }

    values.push(id);
    const queryString = `
      UPDATE transactions 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCounter}
      RETURNING *
    `;

    const [updatedTransaction] = await sql(queryString, values);

    if (!updatedTransaction) {
      return Response.json({ error: 'Transaction not found' }, { status: 404 });
    }

    return Response.json(updatedTransaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    return Response.json({ error: 'Failed to update transaction' }, { status: 500 });
  }
}