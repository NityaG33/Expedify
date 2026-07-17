module.exports = (
    title,
    headerColor,
    heading,
    content
) => {

    return `
    <div
    style="
    max-width:600px;
    margin:auto;
    font-family:Arial,sans-serif;
    background:#ffffff;
    border:1px solid #e5e5e5;
    border-radius:10px;
    overflow:hidden;
    ">

        <div
        style="
        background:${headerColor};
        padding:25px;
        text-align:center;
        color:white;
        ">

            <h1 style="margin:0;">
                ✈️ Expedify
            </h1>

            <p style="margin-top:8px;">
                ${title}
            </p>

        </div>

        <div style="padding:30px;">

            <h2>
                ${heading}
            </h2>

            ${content}

            <hr>

            <p>
                Thank you for choosing
                <strong>Expedify</strong>.
            </p>

            <p>
                Have a wonderful journey!
            </p>

        </div>

    </div>
    `;

};