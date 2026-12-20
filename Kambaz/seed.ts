import type { Express } from "express";

type Course = {
  _id: string;
  name: string;
  description: string;
  number: string;
  startDate: string;
  image: string;
};
type Module = { _id: string; course: string; name: string };

export const courses: Course[] = [
  {
    _id: "1234",
    name: "CS1234 React JS",
    description: "Full Stack software developer",
    number: "CS1234",
    startDate: "2026-01-01",
    image: "/images/reactjs.svg",
  },
  {
    _id: "2345",
    name: "CS2345 Node JS",
    description: "Server side JavaScript",
    number: "CS2345",
    startDate: "2026-01-01",
    image: "/images/nodejs.svg",
  },
  {
    _id: "3456",
    name: "CS3456 MongoDB",
    description: "NoSQL Databases",
    number: "CS3456",
    startDate: "2026-01-01",
    image: "/images/mongodb.svg",
  },
];
export const modules: Module[] = [
  { _id: "m1", course: "1234", name: "Week 1, Course Introduction" },
  { _id: "m2", course: "1234", name: "Week 2, HTML and CSS" },
  { _id: "m3", course: "1234", name: "Week 3, JavaScript" },
  { _id: "m4", course: "2345", name: "Week 1, Node Runtime" },
  { _id: "m5", course: "2345", name: "Week 2, Express Routes" },
  { _id: "m6", course: "3456", name: "Week 1, Documents" },
];
