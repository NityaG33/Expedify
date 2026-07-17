import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
    const [message, setMessage] = useState("");

    useEffect(() => {
        api.get("/api/test")
            .then((res) => {
                setMessage(res.data.message);
            })
            .catch(console.error);
    }, []);

    return (
        <div>
            <h1>{message}</h1>
        </div>
    );
}

export default App;