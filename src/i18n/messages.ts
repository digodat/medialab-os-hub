// Messages for every locale, one JSON file per locale and section.
// `Messages` is the Spanish shape; English and Portuguese are typed against it,
// so a key missing in any locale fails the type check (and the build).
import type { Locale } from "@/i18n/config";

import esCommon from "../../messages/es/common.json";
import esHome from "../../messages/es/home.json";
import esArchitecture from "../../messages/es/architecture.json";
import esMultiClient from "../../messages/es/multiClient.json";
import esProduct from "../../messages/es/product.json";
import esRoadmap from "../../messages/es/roadmap.json";
import esKnowledge from "../../messages/es/knowledge.json";
import esSecurity from "../../messages/es/security.json";
import enCommon from "../../messages/en/common.json";
import enHome from "../../messages/en/home.json";
import enArchitecture from "../../messages/en/architecture.json";
import enMultiClient from "../../messages/en/multiClient.json";
import enProduct from "../../messages/en/product.json";
import enRoadmap from "../../messages/en/roadmap.json";
import enKnowledge from "../../messages/en/knowledge.json";
import enSecurity from "../../messages/en/security.json";
import ptCommon from "../../messages/pt/common.json";
import ptHome from "../../messages/pt/home.json";
import ptArchitecture from "../../messages/pt/architecture.json";
import ptMultiClient from "../../messages/pt/multiClient.json";
import ptProduct from "../../messages/pt/product.json";
import ptRoadmap from "../../messages/pt/roadmap.json";
import ptKnowledge from "../../messages/pt/knowledge.json";
import ptSecurity from "../../messages/pt/security.json";

const es = {
  common: esCommon,
  home: esHome,
  architecture: esArchitecture,
  multiClient: esMultiClient,
  product: esProduct,
  roadmap: esRoadmap,
  knowledge: esKnowledge,
  security: esSecurity,
};

export type Messages = typeof es;

const en: Messages = {
  common: enCommon,
  home: enHome,
  architecture: enArchitecture,
  multiClient: enMultiClient,
  product: enProduct,
  roadmap: enRoadmap,
  knowledge: enKnowledge,
  security: enSecurity,
};

const pt: Messages = {
  common: ptCommon,
  home: ptHome,
  architecture: ptArchitecture,
  multiClient: ptMultiClient,
  product: ptProduct,
  roadmap: ptRoadmap,
  knowledge: ptKnowledge,
  security: ptSecurity,
};

export const MESSAGES: Record<Locale, Messages> = { es, en, pt };
