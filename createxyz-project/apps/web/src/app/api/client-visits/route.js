import sql from "@/app/api/utils/sql";

// GET - List client visits with optional filtering
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const clientName = url.searchParams.get('client_name');
    const limit = parseInt(url.searchParams.get('limit')) || 50;

    // Build dynamic query
    let queryString = `
      SELECT 
        id,
        client_name,
        client_contact,
        visit_time,
        purpose,
        status,
        notes,
        transaction_id,
        created_at
      FROM client_visits 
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

    queryString += ` ORDER BY visit_time DESC LIMIT $${paramCounter}`;
    values.push(limit);

    const visits = await sql(queryString, values);

    return Response.json(visits);
  } catch (error) {
    console.error('Error fetching client visits:', error);
    return Response.json({ error: 'Failed to fetch client visits' }, { status: 500 });
  }
}

// POST - Create new client visit
export async function POST(request) {
  try {
    const {
      client_name,
      client_contact,
      purpose,
      notes,
      transaction_id
    } = await request.json();

    if (!client_name || !purpose) {
      return Response.json({ error: 'Client name and purpose are required' }, { status: 400 });
    }

    const [newVisit] = await sql`
      INSERT INTO client_visits (
        client_name,
        client_contact,
        purpose,
        notes,
        transaction_id
      )
      VALUES (
        ${client_name},
        ${client_contact || null},
        ${purpose},
        ${notes || null},
        ${transaction_id || null}
      )
      RETURNING *
    `;

    return Response.json(newVisit);
  } catch (error) {
    console.error('Error creating client visit:', error);
    return Response.json({ error: 'Failed to create client visit' }, { status: 500 });
  }
}

// PUT - Update client visit
export async function PUT(request) {
  try {
    const {
      id,
      status,
      notes,
      transaction_id
    } = await request.json();

    if (!id) {
      return Response.json({ error: 'Visit ID is required' }, { status: 400 });
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    if (status !== undefined) {
      updateFields.push(`status = $${paramCounter}`);
      values.push(status);
      paramCounter++;
    }

    if (notes !== undefined) {
      updateFields.push(`notes = $${paramCounter}`);
      values.push(notes);
      paramCounter++;
    }

    if (transaction_id !== undefined) {
      updateFields.push(`transaction_id = $${paramCounter}`);
      values.push(transaction_id);
      paramCounter++;
    }

    if (updateFields.length === 0) {
      return Response.json({ error: 'No fields to update' }, { status: 400 });
    }

    values.push(id);
    const queryString = `
      UPDATE client_visits 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCounter}
      RETURNING *
    `;

    const [updatedVisit] = await sql(queryString, values);

    if (!updatedVisit) {
      return Response.json({ error: 'Client visit not found' }, { status: 404 });
    }

    return Response.json(updatedVisit);
  } catch (error) {
    console.error('Error updating client visit:', error);
    return Response.json({ error: 'Failed to update client visit' }, { status: 500 });
  }
}