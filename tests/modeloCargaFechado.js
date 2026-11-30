import { sleep, check } from 'k6';
import exec from 'k6/execution';
import { Trend, Counter, Rate } from 'k6/metrics';
import realizarLogin from '../helpers/requests/login.js';
import gerarTipoPet from '../helpers/utils/dataGenerator.js';
import postPet from '../helpers/requests/pets.js';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000'

const postPetsDuration = new Trend('post_pet_duration');
const postPetReqs = new Counter('post_pets_reqs');
const postPetFailed = new Rate('post_pets_failed');


export const options = {
  // rump up and rump down
  stages: [
    { duration: '5s', target: 10 },
    { duration: '10s', target: 10 },
    { duration: '3s', target: 0 }
  ],

  thresholds: {
    http_req_duration: ['avg<=200', 'p(95)<=32'],
    http_req_failed: ['rate<= 0.01']
  }
};

export function setup() {
  let resLogin = realizarLogin(baseUrl, "tiago", "123456")
  check(resLogin, { "status is 200": (res) => res.status === 200 })
  return resLogin.json('token')
}

// o valor data passado como argumento é o retorno do setup
export default function (data) {
  // Dado dinâmico
  const nomePet = `pet_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`

  // Modularização
  const resPostPets = postPet(baseUrl, nomePet, gerarTipoPet(), data)

  //check 
  check(resPostPets, { "status is 201": (res) => res.status === 201 });

  // Métricas
  postPetsDuration.add(resPostPets.timings.duration);
  postPetReqs.add(1)
  postPetFailed.add(resPostPets.status < 201 || resPostPets.status > 201)
  
  // thinking time
  sleep(1);
}
