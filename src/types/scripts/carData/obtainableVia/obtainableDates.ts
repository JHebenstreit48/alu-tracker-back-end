export type ViaMethod = {
  section?: string;
  pack?: string;
  from?: string[];
  name?: string;
  start?: string;
  end?: string;
  [key: string]: unknown;
};

export type ViaGroup = {
  status: string;
  methods: (ViaMethod | string)[];
  [key: string]: unknown;
};

export type ViaFile = {
  obtainableVia?: ViaGroup[];
  [key: string]: unknown;
};

export type DateMove = {
  method: ViaMethod;
  from: string;
  to: string;
};

export type CarDates = {
  title: string;
  folder: string;
  file: string;
  text: string;
  data: ViaFile;
  moves: DateMove[];
  toConfirm: { name: string; status: string }[];
};