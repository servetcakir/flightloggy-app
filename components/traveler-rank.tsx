import { Award, BadgeCheck, Rocket, Shield, Star, Trophy } from "lucide-react";

/** The rank for a number of flights, and what is missing to the next one. */
export function getTravelerRank(totalFlights: number) {
  if (totalFlights >= 250) {
    return {
      name: "FlightLoggy Legend",
      next: "Maximum rank reached",
      icon: Trophy,
      color: "text-yellow-300",
      ring: "ring-yellow-400/30",
    };
  }

  if (totalFlights >= 100) {
    return {
      name: "Globe Trotter",
      next: `${250 - totalFlights} flights to FlightLoggy Legend`,
      icon: Rocket,
      color: "text-purple-300",
      ring: "ring-purple-400/30",
    };
  }

  if (totalFlights >= 50) {
    return {
      name: "Frequent Flyer",
      next: `${100 - totalFlights} flights to Globe Trotter`,
      icon: Star,
      color: "text-cyan-300",
      ring: "ring-cyan-400/30",
    };
  }

  if (totalFlights >= 25) {
    return {
      name: "Aviator",
      next: `${50 - totalFlights} flights to Frequent Flyer`,
      icon: Shield,
      color: "text-sky-300",
      ring: "ring-sky-400/30",
    };
  }

  if (totalFlights >= 10) {
    return {
      name: "Explorer",
      next: `${25 - totalFlights} flights to Aviator`,
      icon: BadgeCheck,
      color: "text-emerald-300",
      ring: "ring-emerald-400/30",
    };
  }

  return {
    name: "New Traveler",
    next: `${10 - totalFlights} flights to Explorer`,
    icon: Award,
    color: "text-slate-300",
    ring: "ring-slate-400/30",
  };
}
