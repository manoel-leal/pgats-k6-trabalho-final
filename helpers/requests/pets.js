import http from 'k6/http';

function postPet(baseUrl, nomePet, tipoPet, token){
    return http.post(
    `${baseUrl}/pets`,
    JSON.stringify({
      name: nomePet,
      type: tipoPet
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }

  );
}

export default postPet;