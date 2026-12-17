export function registerCheckIn(workspace, eventId, rawCode) {
  const code = String(rawCode ?? '').trim().toUpperCase()
  const draft = structuredClone(workspace)
  const ticket = draft.tickets.find(item => item.code.toUpperCase() === code)

  if (!code || !ticket || ticket.eventId !== eventId) {
    return {
      ok: false,
      reason: 'not_found',
      error: 'El código no corresponde a este evento.'
    }
  }

  if (ticket.checkedIn) {
    return {
      ok: false,
      reason: 'duplicate',
      error: 'Esta entrada ya se utilizó. Se rechazó el segundo ingreso.'
    }
  }

  ticket.checkedIn = true
  return {
    ok: true,
    ticket,
    data: draft
  }
}
