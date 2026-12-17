/**
 * MediCare Doctor Assets Index
 * Central repository of doctor profile images.
 * You can replace any doctor's image file here or in public/doctors/ anytime.
 */

import sarahJenkins from "./sarah-jenkins.jpg";
import robertChen from "./robert-chen.jpg";
import emilyTaylor from "./emily-taylor.jpg";
import davidKim from "./david-kim.jpg";
import amandaWhite from "./amanda-white.jpg";
import michaelRoss from "./michael-ross.jpg";
import jamesWilson from "./james-wilson.jpg";
import lisaRay from "./lisa-ray.jpg";
import marcusVance from "./marcus-vance.jpg";
import sophiaPatel from "./sophia-patel.jpg";
import defaultDoctor from "./default-doctor.png";

export const doctorImages = {
  "DOC-2001": sarahJenkins,
  "DOC-2002": robertChen,
  "DOC-2003": emilyTaylor,
  "DOC-2004": davidKim,
  "DOC-2005": amandaWhite,
  "DOC-2006": michaelRoss,
  "DOC-2007": jamesWilson,
  "DOC-2008": lisaRay,
  "DOC-2009": marcusVance,
  "DOC-2010": sophiaPatel,
  "default": defaultDoctor
};

export const doctorImageMapByName = {
  "Dr. Sarah Jenkins": sarahJenkins,
  "Dr. Robert Chen": robertChen,
  "Dr. Emily Taylor": emilyTaylor,
  "Dr. David Kim": davidKim,
  "Dr. Amanda White": amandaWhite,
  "Dr. Michael Ross": michaelRoss,
  "Dr. James Wilson": jamesWilson,
  "Dr. Lisa Ray": lisaRay,
  "Dr. Marcus Vance": marcusVance,
  "Dr. Sophia Patel": sophiaPatel
};

export {
  sarahJenkins,
  robertChen,
  emilyTaylor,
  davidKim,
  amandaWhite,
  michaelRoss,
  jamesWilson,
  lisaRay,
  marcusVance,
  sophiaPatel,
  defaultDoctor
};

export default doctorImages;
