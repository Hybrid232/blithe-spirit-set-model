export const C = {
  emerald: '#1F3D33',
  panel: '#2E5A4B',
  brass: '#B08D57',
  ivory: '#EDE3CF',
  claret: '#6B1E2A',
  walnut: '#6E4B2E',
  glass: '#9DB8A8',
}

export const PALETTE = [
  ['emerald', 'Walls'],
  ['panel', 'Rug and wainscot'],
  ['brass', 'Metal trim'],
  ['ivory', 'Light upholstery'],
  ['claret', 'Accent fabric'],
  ['walnut', 'Wood'],
]

export const INFO = {
  wall: ['Upstage wall', 'The only full-height scenery, placed on the one side with no audience. Emerald paint above a lighter panelled wainscot, with brass rails.', 'Wall'],
  windows: ['French windows', "Called for in Coward's stage directions, opening onto the garden. Claret curtains frame them and add warmth.", 'Windows'],
  fireplace: ['Fireplace', 'The stage directions call for an open fire. The cream surround catches light and anchors the centre; a flicker effect adds warmth.', 'Fireplace'],
  mirror: ['Sunburst mirror and sconces', 'The clearest 1930s Art Deco statement in the room. The sconces are working practical lights.', null],
  doors: ['Double doors to the hall', "Lead to the hall, dining room, stairs and servants' quarters. Brass trim and a stepped Deco top keep the farce's entrances easy to read.", 'Doors'],
  rug: ['Art Deco rug', 'Defines the living room without walls, as in the reference production. Its concentric brass bands echo the mirror.', 'Rug'],
  armchairL: ['Wingback armchair', 'Upholstered in the accent fabric, flanking the fire. Traditional English pieces keep the room reading as a Kent country house.', 'Armchair'],
  armchairR: ['Wingback armchair', 'Upholstered in the accent fabric, flanking the fire. Traditional English pieces keep the room reading as a Kent country house.', 'Armchair'],
  table: ['Séance table', 'Round walnut table with five chairs: Charles, Ruth, Dr and Mrs Bradman, and Madame Arcati. Low chair backs keep sightlines open.', 'Séance table'],
  sofa: ['Low sofa', 'Ivory sofa with rounded arms and a deliberately low back, so the house-right audience can see past it.', 'Sofa'],
  lamp: ['Lamp table', 'A working practical lamp: warm light from inside the room, dimmed for the séance.', 'Lamp'],
  bar: ['Bar cart', 'Real glassware for the dry martinis Charles mixes in Act I. An audience this close notices props.', 'Bar cart'],
  gramophone: ['Gramophone cabinet', 'Plays Irving Berlin\'s "Always", the song that summons Elvira. It can hide a speaker for the sound cue.', 'Gramophone'],
  seating: ['Audience', 'Three-sided thrust seating: house left, house centre and house right, three rows each. Tall scenery stays upstage.', null],
}

export const PRESETS = [
  ['Overview', [6.5, 7, 10], [0, 0.6, 0]],
  ['House centre', [0, 1.9, 6.4], [0, 0.9, -0.8]],
  ['House left', [-7.6, 2.4, 0.6], [0, 0.9, -0.2]],
  ['House right', [7.6, 2.4, 0.6], [0, 0.9, -0.2]],
  ['Séance table', [-2.9, 1.7, 2.7], [-1.1, 0.6, 0.3]],
]

export const SCHEMES = [
  ['Emerald & brass', { ...C }],
  ['Claret & walnut', { ...C, emerald: '#5A1F24', panel: '#3E4A3A', brass: '#C9A227', ivory: '#F1E6D2', claret: '#3E4A3A', walnut: '#4A2F1E' }],
  ['Blush & plum', { ...C, emerald: '#D9B8B4', panel: '#2B2A33', brass: '#B08D57', ivory: '#F3ECE3', claret: '#6E5168', walnut: '#C9A46A' }],
]

export const LAYOUT = {
  rug: { x: 0, z: 0.6, ry: 0 },
  armchairL: { x: -1.3, z: -1.7, ry: 0.45 },
  armchairR: { x: 1.3, z: -1.7, ry: -0.45 },
  table: { x: -1.1, z: 0.3, ry: 0 },
  sofa: { x: 2.05, z: 0.65, ry: -Math.PI / 2 },
  lamp: { x: -2.15, z: 1.8, ry: 0 },
  bar: { x: -3.2, z: -1.4, ry: 0.5 },
  gramophone: { x: 3.4, z: -1.5, ry: -0.5 },
}
