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
    let time = req.query.time;
    let pname = req.query.patient;
    let phone = req.query.phone;
    let reason = req.query.reason;

    mysqlCon.query(
        "insert INTO fetching VALUES (NULL,?,?,?,?,?,?,?,?,0)", [hospital, treatment, doctor, date, time, pname, phone, reason],
        function (err, resultJSONAry) {

            if (err == null)
                resp.sendFile(__dirname + "/public/response.html");
            else
                resp.send(err.message);

        }
    );
});