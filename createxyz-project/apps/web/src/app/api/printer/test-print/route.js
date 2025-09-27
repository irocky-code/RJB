import sql from "@/app/api/utils/sql";

// POST - Send test print to thermal printer
export async function POST(request) {
  try {
    const { printerType = 'bluetooth', paperSize = '80mm' } = await request.json();

    // Generate ESC/POS commands for test receipt
    const testReceiptCommands = generateTestReceiptCommands(paperSize);

    // Simulate printer connection and sending commands
    // In a real implementation, this would interface with actual printer hardware
    await simulatePrinterCommunication(printerType, testReceiptCommands);

    return Response.json({
      success: true,
      message: 'Test receipt sent to printer successfully',
      commands: testReceiptCommands.join('\n'),
      printerType,
      paperSize
    });

  } catch (error) {
    console.error('Error sending test print:', error);
    return Response.json({ 
      success: false,
      error: 'Failed to send test print' 
    }, { status: 500 });
  }
}

function generateTestReceiptCommands(paperSize = '80mm') {
  const width = paperSize === '58mm' ? 32 : 48;
  
  const commands = [
    '\x1B\x40', // Initialize printer
    '\x1B\x61\x01', // Center alignment
    '\x1B\x21\x30', // Double height and width
    'RJB TRANZ\n',
    '\x1B\x21\x00', // Normal text
    'Test Receipt\n',
    '\x1B\x61\x00', // Left alignment
    '-'.repeat(width) + '\n',
    'Date: ' + new Date().toLocaleDateString() + '\n',
    'Time: ' + new Date().toLocaleTimeString() + '\n',
    'Receipt #: TEST-' + Math.random().toString(36).substring(7).toUpperCase() + '\n',
    '-'.repeat(width) + '\n',
    'Printer Type: ESC/POS Thermal\n',
    'Paper Size: ' + paperSize + '\n',
    'Status: Connected\n',
    '-'.repeat(width) + '\n',
    'This is a test receipt to verify\n',
    'printer connectivity and ESC/POS\n',
    'command compatibility.\n',
    '\n',
    '\x1B\x61\x01', // Center alignment
    'Thank you!\n',
    'Visit: rjbtranz.com\n',
    '\n\n\n',
    '\x1D\x56\x00' // Cut paper
  ];

  return commands;
}

async function simulatePrinterCommunication(printerType, commands) {
  // Simulate network delay for printer communication
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Log printer activity (in real implementation, this would be actual hardware communication)
  console.log(`Sending ${commands.length} ESC/POS commands to ${printerType} printer`);
  console.log('Commands:', commands.slice(0, 5).join(' '), '...');
  
  // Simulate potential connection issues (10% chance)
  if (Math.random() < 0.1) {
    throw new Error(`Printer communication error: ${printerType} printer not responding`);
  }
  
  return true;
}