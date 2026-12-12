// Zasloni modula Ekipe in igralci. Datoteke v src/app/<vloga>/ jih samo izvozijo:
// tako adminu in trenerju ni treba imeti dveh kopij istega zaslona, katere poti obstajajo
// za katero vlogo, pa je še vedno razvidno iz map v src/app (npr. trener nima teams/new).
export { AddPlayerScreen } from './AddPlayerScreen';
export { ChildrenScreen } from './ChildrenScreen';
export { EditPlayerScreen } from './EditPlayerScreen';
export { EditTeamScreen } from './EditTeamScreen';
export { NewTeamScreen } from './NewTeamScreen';
export { PlayerScreen } from './PlayerScreen';
export { TeamScreen } from './TeamScreen';
export { TeamsScreen } from './TeamsScreen';
