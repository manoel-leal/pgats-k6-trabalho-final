import { SharedArray } from 'k6/data';

const pets = new SharedArray('pets', function () {
  return JSON.parse(open('../../fixtures/massaDeDados.json'));
})

function gerarTipoPet(){
  return pets[Math.floor(Math.random() * pets.length)].tipo
}

export default gerarTipoPet