import type { Service } from "@mtm/shared";
import type { ContactNeed } from "@mtm/shared/contact-fields";

/** The services that help with any of the picked goals. */
export function matchingServices(services: Pick<Service, "id" | "goals">[], goals: ContactNeed[]): string[] {
  return services.filter((service) => service.goals.some((goal) => goals.includes(goal))).map((service) => service.id);
}

/** The contact page with those goals already chosen. */
export function contactLinkFor(path: string, goals: ContactNeed[]): string {
  return goals.length ? `${path}?needs=${goals.join(",")}` : path;
}
