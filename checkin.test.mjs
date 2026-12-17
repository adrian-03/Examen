import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registerCheckIn } from './checkin.js'
import { validate } from './server/domain.mjs'

test('Un mismo código QR permite el primer ingreso pero rechaza un segundo intento', () => {
  const initialWorkspace = {
    events: [
      { id: 'e1', name: 'Encuentro DevOps', date: '2026-12-16', capacity: 2 }
    ],
    tickets: [
      { id: 't1', eventId: 'e1', name: 'Participante Demo', code: 'PASE-DEMO-01', checkedIn: false }
    ]
  }

  // Primer ingreso: debe permitirse y marcar checkedIn = true sin mutar el estado original
  const firstAttempt = registerCheckIn(initialWorkspace, 'e1', 'PASE-DEMO-01')
  assert.equal(firstAttempt.ok, true)
  assert.equal(firstAttempt.ticket.checkedIn, true)
  assert.equal(initialWorkspace.tickets[0].checkedIn, false)
  assert.equal(validate(firstAttempt.data), undefined)

  // Segundo intento con el mismo código: debe rechazarse
  const secondAttempt = registerCheckIn(firstAttempt.data, 'e1', ' pase-demo-01 ')
  assert.equal(secondAttempt.ok, false)
  assert.equal(secondAttempt.reason, 'duplicate')
  assert.match(secondAttempt.error, /rechazó el segundo ingreso/i)
  assert.equal(secondAttempt.data, undefined)
})

test('Rechaza códigos inexistentes o pertenecientes a otro evento', () => {
  const workspace = {
    events: [
      { id: 'e1', name: 'Evento A', date: '2026-12-16', capacity: 5 },
      { id: 'e2', name: 'Evento B', date: '2026-12-17', capacity: 5 }
    ],
    tickets: [
      { id: 't1', eventId: 'e1', name: 'Invitado A', code: 'PASE-A001', checkedIn: false }
    ]
  }

  const wrongEvent = registerCheckIn(workspace, 'e2', 'PASE-A001')
  assert.equal(wrongEvent.ok, false)
  assert.equal(wrongEvent.reason, 'not_found')

  const unknownCode = registerCheckIn(workspace, 'e1', 'PASE-NO-EXISTE')
  assert.equal(unknownCode.ok, false)
  assert.equal(unknownCode.reason, 'not_found')
})
