import http from 'k6/http';

function realizarLogin(baseUrl, usuario, senha) {
    return http.post(
        `${baseUrl}/login`,
        JSON.stringify({
            username: usuario,
            password: senha
        }),
        {
            headers: {
                'Content-Type': 'application/json'
            }
        }

    );
}

export default realizarLogin;