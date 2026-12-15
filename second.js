// primitive Type
let fname = "Suraj"; // string
let lname = "rai";  // String
let age = 30;    // number
let isActive = true;  // boolean
let result;      // undefined
let data = null;   //null
let big = 123456789n;  // BigInt
let id = Symbol("id");  //Symbol

// Non primitive 
let student = {
    name: "Ajay",
    age:22,
    college:"JECRC"
}
console.log(student);
//console.log(student.name);
console.log(student["name"]);
student["age"] = student["age"]+1;
console.log(student["age"]);

let marks = [80,90,95,97,100];
console.log(marks);
console.log(marks[0]);

// Type check
console.log(typeof"Suraj");
console.log(typeof 100);
console.log(typeof true);
console.log(typeof null);
console.log(typeof id);
console.log(typeof {});
console.log(typeof undefined);

// case1

// const student1 = {
//     fname: "raja",
//     lname: "rai",
//     age:  24
// }

// console.log(student1.fname + " " + student1,lname)