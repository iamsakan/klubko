import type { ResponseEvent } from './api';

export function roster({ team, responses }: ResponseEvent) {
  const answers = new Map(responses.map((answer) => [answer.player_id, answer]));
  return team.players
    .map((player) => ({
      id: player.id,
      name: `${player.first_name} ${player.last_name}`,
      answer: answers.get(player.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'sl'));
}
