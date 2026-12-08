import { Pet } from './Pet';
jest.mock('expo-crypto', () => {
  let n = 0;
  return { randomUUID: () => `uuid-${++n}` };
});
describe('Pet', () => {
  it('gera id e carimbos de data ao criar', () => {
    const pet = new Pet({ nome: 'Thor' });
    expect(pet.id).toMatch(/^uuid-/);
    expect(pet.criadoEm).toBe(pet.atualizadoEm);
    expect(pet.excluidoEm).toBeNull();
  });
  it('copia sem alterar o original e mantém o id e os métodos', () => {
    const pet = new Pet({ nome: 'Thor', sexo: 'macho' });
    const copia = pet.copia();
    copia.nome = 'Luna';
    expect(pet.nome).toBe('Thor');
    expect(copia).toBeInstanceOf(Pet);
    expect(copia.id).toBe(pet.id);
    expect(copia.deNome).toBe('do Luna');
    expect(copia.validar()).toEqual({});
  });
  it('usa Ele, Ela ou o nome conforme o sexo', () => {
    expect(new Pet({ nome: 'Luna', sexo: 'femea' }).ele).toBe('Ela');
    expect(new Pet({ nome: 'Thor', sexo: 'macho' }).ele).toBe('Ele');
    expect(new Pet({ nome: ' Pipoca ', sexo: 'desconhecido' }).ele).toBe('Pipoca');
  });
  it('flexiona o texto de nascimento pelo sexo', () => {
    const base = { nome: 'A', nascimento: '2022-03-12' };
    expect(new Pet({ ...base, sexo: 'femea' }).textoNascimento).toMatch(/^Nascida em /);
    expect(new Pet({ ...base, sexo: 'macho' }).textoNascimento).toMatch(/^Nascido em /);
    expect(new Pet({ ...base, sexo: 'desconhecido' }).textoNascimento).toMatch(/^Nascimento: /);
    expect(new Pet({ ...base, sexo: 'femea', nascimentoAproximado: true }).textoNascimento).toMatch(
      /^Nascimento aproximado: /,
    );
    expect(new Pet({ nome: 'A' }).textoNascimento).toBe('');
  });
  it('só exige nome e, para "outro", a espécie', () => {
    expect(new Pet({ nome: '' }).validar().nome).toBeDefined();
    expect(new Pet({ nome: '   ' }).validar().nome).toBeDefined();
    expect(new Pet({ nome: 'Thor' }).validar()).toEqual({});
    expect(new Pet({ nome: 'Pipoca', especie: 'outro' }).validar().especie).toBeDefined();
    expect(new Pet({ nome: 'Pipoca', especie: 'outro', especieOutra: 'Coelho' }).validar()).toEqual({});
  });
  it('flexiona a espécie pelo sexo', () => {
    expect(new Pet({ nome: 'A', especie: 'cachorro', sexo: 'femea' }).rotuloEspecie).toBe('Cachorra');
    expect(new Pet({ nome: 'A', especie: 'cachorro', sexo: 'macho' }).rotuloEspecie).toBe('Cachorro');
    expect(new Pet({ nome: 'A', especie: 'gato', sexo: 'femea' }).rotuloEspecie).toBe('Gata');
    expect(new Pet({ nome: 'A', especie: 'gato', sexo: 'desconhecido' }).rotuloEspecie).toBe('Gato');
    expect(new Pet({ nome: 'A', especie: 'outro', especieOutra: ' Coelho ' }).rotuloEspecie).toBe('Coelho');
  });
  it('monta "da Luna", "do Thor" e "de Pipoca"', () => {
    expect(new Pet({ nome: 'Luna', sexo: 'femea' }).deNome).toBe('da Luna');
    expect(new Pet({ nome: 'Thor', sexo: 'macho' }).deNome).toBe('do Thor');
    expect(new Pet({ nome: 'Pipoca' }).deNome).toBe('de Pipoca');
  });
  it('monta "a Luna", "o Mingau" e só "Pipoca" quando o sexo não foi informado', () => {
    expect(new Pet({ nome: 'Luna', sexo: 'femea' }).oNome).toBe('a Luna');
    expect(new Pet({ nome: ' Mingau ', sexo: 'macho' }).oNome).toBe('o Mingau');
    expect(new Pet({ nome: 'Pipoca' }).oNome).toBe('Pipoca');
  });
  it('monta "pela Luna", "pelo Mingau" e "por Pipoca"', () => {
    expect(new Pet({ nome: 'Luna', sexo: 'femea' }).porNome).toBe('pela Luna');
    expect(new Pet({ nome: 'Mingau', sexo: 'macho' }).porNome).toBe('pelo Mingau');
    expect(new Pet({ nome: 'Pipoca', sexo: 'desconhecido' }).porNome).toBe('por Pipoca');
  });

  it('mostra "Idade desconhecida" sem nascimento', () => {
    expect(new Pet({ nome: 'A' }).resumo).toBe('Cachorro • Idade desconhecida');
  });
  it('ida e volta entre o model e a linha do banco', () => {
    const original = new Pet({
      nome: ' Luna ',
      especie: 'cachorro',
      sexo: 'femea',
      raca: 'Golden Retriever',
      nascimento: '2022-03-12',
      nascimentoAproximado: true,
      castrado: 'sim',
      fotoUri: 'file:///fotos/luna.jpg',
    });
    const linha = {
      ...original.toRow(),
      id: original.id,
      criado_em: original.criadoEm,
      atualizado_em: original.atualizadoEm,
      excluido_em: null,
      autor_dispositivo_id: 'aparelho-1',
    };
    const copia = Pet.fromRow(linha);
    expect(copia.id).toBe(original.id);
    expect(copia.nome).toBe('Luna');
    expect(copia.nascimentoAproximado).toBe(true);
    expect(copia.castrado).toBe('sim');
    expect(copia.falecido).toBe(false);
    expect(copia.autorDispositivoId).toBe('aparelho-1');
    expect(copia.fotoUri).toBe('file:///fotos/luna.jpg');
  });
  it('desfaz o falecimento', () => {
    const pet = new Pet({ nome: 'Bidu' });
    pet.marcarComoFalecido('2025-03-14');
    pet.desfazerFalecimento();
    expect(pet.falecido).toBe(false);
    expect(pet.dataFalecimento).toBeNull();
    expect(pet.toRow()).toMatchObject({ falecido: 0, data_falecimento: null });
  });

  it('marca como falecido', () => {
    const pet = new Pet({ nome: 'Bidu' });
    pet.marcarComoFalecido('2025-03-14');
    expect(pet.falecido).toBe(true);
    expect(pet.dataFalecimento).toBe('2025-03-14');
    expect(pet.toRow().falecido).toBe(1);
  });
});
