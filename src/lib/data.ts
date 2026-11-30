// Typed access to the editable JSON content in src/data/.
import timelineJson from '../data/timeline.json';
import conceptsJson from '../data/concepts.json';
import teamJson from '../data/team.json';
import feasibilityJson from '../data/feasibility.json';
import processesJson from '../data/processes.json';
import resourcesJson from '../data/resources.json';
import siteJson from '../data/site.json';
import type { Criterion, Era, Preset, Process, Role, Stage, Verdict } from './types';

export const eras = timelineJson.eras as Era[];
export const concepts = conceptsJson;
export const roles = teamJson.roles as Role[];
export const stages = teamJson.stages as Stage[];
export const criteria = feasibilityJson.criteria as Criterion[];
export const verdicts = feasibilityJson.verdicts as Verdict[];
export const presets = feasibilityJson.presets as Preset[];
export const departments = processesJson.departments;
export const processes = processesJson.processes as Process[];
export const resources = resourcesJson;
export const site = siteJson;

export const asset = (p: string) => import.meta.env.BASE_URL + p.replace(/^\//, '');
