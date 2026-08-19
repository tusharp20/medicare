var express = require("express");

var app = express();

app.listen(2008, function () {
    console.log("Server Started");
})
app.use(express.static(__dirname + "/public"));
// to open index file 
app.get("/", function (req, resp) {
    resp.sendFile(__dirname + "/public/index.html");
});
//provider
app.get("/patientDash",   function (req, resp) {
    var path = __dirname + "/public/provider.html";
    resp.sendFile(path);
})
//appointment
app.get("/appointment", function (req, resp) {
    resp.sendFile(__dirname + "/public/appointment.html");
});
//my appointment
app.get("/myAppointment", function (req, resp) {
    resp.sendFile(__dirname + "/public/myAppointment.html");
});
//manage_hospital
app.get("/manageHospital", function (req, resp) {
    var path = __dirname + "/public/manageHospital.html";
    resp.sendFile(path);
})
//manage doctor
app.get("/manageDoctor", function (req, resp) {
    var path = __dirname + "/public/manageDoctor.html";
    resp.sendFile(path);
})
//manage Appointment
app.get("/manageAppointments", function (req, resp) {
    var path = __dirname + "/public/manageAppointments.html";
    resp.sendFile(path);
})
//Admin Dash
app.get("/adminDash", function (req, resp) {
    var path = __dirname + "/public/adminDash.html";
    resp.sendFile(path);
})
//=========MYSQL=========================
var mysql = require("mysql2");
require("dotenv").config();
var cloudinary = require("cloudinary").v2;
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API,
    api_secret: process.env.CLOUD_KEY // Click 'View API Keys' above to copy your API secret
});
let url = process.env.AIVEN_URL;
let mysqlCon = mysql.createConnection(url);
mysqlCon.connect(function (err) {
    if (err == null)
        console.log("Connected Successfully");
    else
        console.log(err.message);
})

//========AJAX================
app.get("/check-email", function (req, resp) {
    let email = req.query.emailKuch;
    mysqlCon.query("select *  from signup where emailid=?", [email], function (err, resultJSONAry) {

        if (err == null) {
            if (resultJSONAry.length == 1)
                resp.send("Already Occupied");
            else
                resp.send("Available");
        }
        else
            resp.send(err.message);

    })
})
app.get("/signup-process", function (req, resp) {

    let email = req.query.emailKuch;
    let pwd = req.query.pwdKuch;
    let utype = req.query.utypeKuch;


    mysqlCon.query("insert into signup values(?,?,?)", [email, pwd, utype], function (err) {

        if (err == null)
            resp.send("Signup successfully!!");
        else
            resp.send(err.message);
    })
});

// =========================
// LOGIN
// =========================

app.get("/login-process", function (req, resp) {

    let email = req.query.emailKuchlogin;
    let pwd = req.query.pwdKuchlogin;

    mysqlCon.query(
        "SELECT * FROM signup WHERE emailid=? AND Pwd=?",
        [email, pwd],
        function (err, result) {

            if (err == null) {

                if (result.length > 0) {

                    resp.send(result[0].Utype);

                }
                else {

                    resp.send("Invalid");

                }

            }
            else {

                resp.send(err.message);

            }

        }
    );

});

//====================================================
//              PROVIDERS PAGE
//====================================================
//================ OPEN PROVIDERS PAGE ===============
//====================================================
//              FETCH TREATMENTS
//====================================================

app.get("/fetch-treatments", function (req, resp) {
    mysqlCon.query(
        "select distinct treatment from hospital",
        function (err, resultJSONAry) {
            if (err == null)
                resp.send(resultJSONAry);
            else
                resp.send(err.message);
        }
    );
});


//====================================================
//       SHOW HOSPITAL BY TREATMENT
//====================================================

app.get("/show-HospitalByTreatment", function (req, resp) {

    let treatment = req.query.treatment;


    mysqlCon.query(
        "select * from hospital where treatment like ?",
        ["%" + treatment + "%"],
        function (err, resultJSONAry) {

            if (err == null) {

                resp.send(resultJSONAry);

            }
            else {

                resp.send(err.message);

            }

        }
    );

});
//==============
//================ FETCH CITIES =================

app.get("/fetch-Cities", function (req, resp) {

    mysqlCon.query(
        "select  distinct city from hospital",
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );

});
//================ FETCH TREATMENTS BY CITY =================

app.get("/fetch-Treatmentsbycity", function (req, resp) {

    let city = req.query.cityKuch;

    mysqlCon.query(
        "SELECT DISTINCT treatment FROM hospital WHERE city=?",
        [city],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );

});

//================ FETCH COST BY CITY + TREATMENT =================

app.get("/fetch-Costs", function (req, resp) {

    let city = req.query.cityKuch;
    let treatment = req.query.treatmentKuch;

    mysqlCon.query(
        "select distinct cost from hospital where city=? and treatment=?",
        [city, treatment],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );

});
//filter 
app.get("/fetch-hospitals2", function (req, resp) {

    let city = req.query.cityKuch;
    let treatment = req.query.treatmentKuch;
    let cost = req.query.costKuch;

    mysqlCon.query(
        "select * from hospital where city=? and treatment=? and cost=?",
        [city, treatment, cost],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );

});

// view details
app.get("/fetch-hospital-details", function (req, resp) {

    let hosname = req.query.hosname;

    mysqlCon.query(
        "SELECT * FROM hospital WHERE hosname=?",
        [hosname],
        function (err, resultJSONAry) {

            if (err == null) {
                resp.json(resultJSONAry);
            }
            else {
                resp.send(err.message);
            }

        }
    );

});
//dr 1
app.get("/fetch-doctor-info", function (req, resp) {

    let drname = req.query.drname;

    mysqlCon.query(
        `SELECT info2.*
         FROM hospital
         INNER JOIN info2
         ON hospital.drname1 = info2.drname
         WHERE hospital.drname1 = ?`,
        [drname],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );

});
//dr 2
app.get("/fetch-doctor2", function (req, resp) {

    let drname = req.query.drname;

    mysqlCon.query(
        `SELECT info2.*
         FROM hospital
         INNER JOIN info2
         ON hospital.drname2 = info2.drname
         WHERE hospital.drname2 = ?`,
        [drname],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );

});


//get hospitals for appointment page
app.get("/fetch-hospital-details", function (req, resp) {

    let hosname = req.query.hosname;

    mysqlCon.query(
        "SELECT * FROM hospital WHERE hosname=?",
        [hosname],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );
});
//treatment in appointment
app.get("/fetch-treatment-by-hospital", function (req, resp) {

    let hosname = req.query.hosname;

    mysqlCon.query(
        "SELECT DISTINCT treatment FROM hospital WHERE hosname=?",
        [hosname],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );
});
//fetch doctor in appointment
// doctor in appointment
app.get("/fetch-doctors-by-hospital-treatment", function (req, resp) {

    let hosname = req.query.hosname;
    let treatment = req.query.treatment;

    mysqlCon.query(
        "SELECT drname1, drname2 FROM hospital WHERE hosname=? AND treatment=?",
        [hosname, treatment],
        function (err, resultJSONAry) {

            if (err == null)
                resp.json(resultJSONAry);
            else
                resp.send(err.message);

        }
    );
});
// Submit appointment
app.get("/book-appointment", function (req, resp) {


    let hospital = req.query.hosname;
    let treatment = req.query.treatment;
    let doctor = req.query.doctor;
    let date = new Date(req.query.date);

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    let mysqlDate = year + "-" + month + "-" + day;
    let time = new Date(req.query.time);

    let hours = String(time.getHours()).padStart(2, "0");
    let minutes = String(time.getMinutes()).padStart(2, "0");

    let mysqlTime = hours + ":" + minutes + ":00";
    let pname = req.query.patient;
    let phone = req.query.phone;
    let reason = req.query.reason;

    mysqlCon.query(
        "insert INTO fetching VALUES (NULL,?,?,?,?,?,?,?,?,0)", [hospital, treatment, doctor, mysqlDate, time, pname, phone, reason],
        function (err, resultJSONAry) {

            if (err == null)
                resp.send("success");

            else
                resp.send(err.message);

        }
    );
});
//my_appointment
app.get("/fetch-my-appointments", function (req, resp) {

    mysqlCon.query(
        "SELECT * FROM fetching",
        function (err, resultJSONAry) {

            if (err == null) {

                console.log(resultJSONAry);

                resp.json(resultJSONAry);

            }
            else {

                console.log(err);

                resp.send(err.message);

            }

        }
    );

});
// ==========================================
// FETCH ALL HOSPITALS
// ==========================================

app.get("/fetch-all-hospitals", function (req, resp) {

    mysqlCon.query("SELECT * FROM hospital", function (err, resultJSONAry) {

        if (err == null) {

            resp.json(resultJSONAry);

        }
        else {

            resp.send(err.message);

        }

    }
    );

});


// ==========================================
//  insert/add NEW HOSPITAL
// ==========================================

app.get("/save-hospital", function (req, resp) {

    let hosname = req.query.hosname;
    let address = req.query.address;
    let contact = req.query.contact;
    let city = req.query.city;
    let treatment = req.query.treatment;
    let cost = req.query.cost;
    let drname1 = req.query.drname1;
    let drname2 = req.query.drname2;


    mysqlCon.query(

        "INSERT INTO hospital VALUES (?, ?, ?, ?, ?, ?, ?, ?)",

        [
            hosname,
            address,
            contact,
            city,
            treatment,
            cost,
            drname1,
            drname2
        ],

        function (err, result) {

            if (err == null) {

                resp.send("Hospital Added Successfully!");

            }
            else {

                resp.send(err.message);

            }

        }

    );

});
// DELETE HOSPITAL
app.get("/delete-hospital", function (req, resp) {

    let hosname = req.query.hosname;

    mysqlCon.query(
        "DELETE FROM hospital WHERE hosname=?",
        [hosname],
        function (err, result) {

            if (err == null) {

                resp.send("Hospital Deleted Successfully!");

            }
            else {

                resp.send(err.message);

            }

        }
    );

});
//Update hospital data
// ==========================================
// UPDATE HOSPITAL
// ==========================================

app.get("/update-hospital", function (req, resp) {

    let oldHosname = req.query.oldHosname;

    let hosname = req.query.hosname;
    let address = req.query.address;
    let contact = req.query.contact;
    let city = req.query.city;
    let treatment = req.query.treatment;
    let cost = req.query.cost;
    let drname1 = req.query.drname1;
    let drname2 = req.query.drname2;

    mysqlCon.query(
        `UPDATE hospital
         SET hosname=?,
             address=?,
             contact=?,
             city=?,
             treatment=?,
             cost=?,
             drname1=?,
             drname2=?
         WHERE hosname=?`,
        [
            hosname,
            address,
            contact,
            city,
            treatment,
            cost,
            drname1,
            drname2,
            oldHosname
        ],
        function (err, result) {

            if (result.affectedRows > 0) {
                resp.send("Hospital Updated Successfully!");
            }
            else {
                resp.send("Hospital not found!");
            }

        }
    );

});
// =========================
// FETCH ALL DOCTORS
// =========================

app.get("/fetch-all-doctors", function (req, resp) {

    let sql = "SELECT * FROM info2";

    mysqlCon.query(sql, function (err, result) {

        if (err) {
            resp.send(err);
        }
        else {
            resp.send(result);
        }

    });

});


// =========================
// ADD DOCTOR
// =========================

app.get("/save-doctor", function (req, resp) {

    let drname = req.query.drname;
    let hosname = req.query.hosname;
    let spl = req.query.spl;
    let exp = req.query.exp;

    let sql = "INSERT INTO info2 VALUES (?,?,?,?)";

    mysqlCon.query(sql, [drname, hosname, spl, exp], function (err, result) {

        if (err) {
            resp.send(err);
        }
        else {
            resp.send("Doctor Added Successfully");
        }

    });

});

// =========================
// DELETE DOCTOR
// =========================

app.get("/delete-doctor", function (req, resp) {

    let drname = req.query.drname;

    mysqlCon.query(
        "DELETE FROM info2 WHERE drname=?",
        [drname],
        function (err, result) {

            if (err == null) {

                if (result.affectedRows > 0) {
                    resp.send("Doctor Deleted Successfully!");
                }
                else {
                    resp.send("Doctor Not Found!");
                }

            }
            else {

                resp.send(err.message);

            }

        }
    );

});
// =========================
// UPDATE DOCTOR
// =========================

app.get("/update-doctor", function (req, resp) {

    let oldDrname = req.query.oldDrname;

    let drname = req.query.drname;
    let hosname = req.query.hosname;
    let spl = req.query.spl;
    let exp = req.query.exp;


    mysqlCon.query(

        `UPDATE info2
         SET drname=?,
             hosname=?,
             spl=?,
             exp=?
         WHERE drname=?`,

        [
            drname,
            hosname,
            spl,
            exp,
            oldDrname
        ],

        function (err, result) {

            if (err == null) {

                if (result.affectedRows > 0) {

                    resp.send("Doctor Updated Successfully!");

                }
                else {

                    resp.send("Doctor Not Found!");

                }

            }
            else {

                resp.send(err.message);

            }

        }

    );

});
//fetch appointments 
// =========================
// FETCH ALL APPOINTMENTS
// =========================

app.get("/fetch-all-appointments", function (req, resp) {

    mysqlCon.query(
        "SELECT * FROM fetching",
        function (err, result) {

            if (err == null) {

                resp.json(result);

            }
            else {

                resp.send(err.message);

            }

        }
    );

});
// =========================
// ACCEPT APPOINTMENT
// =========================

app.get("/accept-appointment", function (req, resp) {

    let appointmentid = req.query.appointmentid;

    mysqlCon.query(
        "UPDATE fetching SET status=1 WHERE appointmentid=?",
        [appointmentid],
        function (err, result) {

            if (err == null) {

                if (result.affectedRows > 0) {

                    resp.send("Appointment Accepted Successfully!");

                }
                else {

                    resp.send("Appointment Not Found!");

                }

            }
            else {

                resp.send(err.message);

            }

        }
    );

});
// =========================
// DELETE APPOINTMENT
// =========================

app.get("/delete-appointment", function (req, resp) {

    let appointmentid = req.query.appointmentid;

    mysqlCon.query(
        "DELETE FROM fetching WHERE appointmentid=?",
        [appointmentid],
        function (err, result) {

            if (err == null) {

                if (result.affectedRows > 0) {

                    resp.send("Appointment Deleted Successfully!");

                }
                else {

                    resp.send("Appointment Not Found!");

                }

            }
            else {

                resp.send(err.message);

            }

        }
    );

});