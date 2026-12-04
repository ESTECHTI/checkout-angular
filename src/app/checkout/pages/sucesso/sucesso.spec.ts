import { CheckoutEstado } from '../../checkout-estado';
import { planoNexo } from '../../models/produto';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Sucesso } from './sucesso';

describe('Sucesso', () => {
  let component: Sucesso;
  let fixture: ComponentFixture<Sucesso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sucesso],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Sucesso);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('exibe o meio e o final informado no comprovante do cartão', async () => {
    TestBed.inject(CheckoutEstado).registrarAprovacao(planoNexo, 'credito', '4444');
    await fixture.whenStable();
    const linhas = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('dl div'));
    const pagamento = linhas.find(linha => linha.querySelector('dt')?.textContent === 'Pagamento');
    expect(pagamento?.querySelector('dd')?.textContent).toBe('Crédito •••• 4444');
  });

  it('solicita a impressão ao clicar em Ver recibo após a aprovação', async () => {
    const tela = fixture.nativeElement as HTMLElement;
    const botaoVerRecibo = () => Array.from(tela.querySelectorAll('button'))
      .find(botao => botao.textContent?.trim() === 'Ver recibo');
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    try {
      expect(botaoVerRecibo()).toBeUndefined();
      TestBed.inject(CheckoutEstado).registrarAprovacao(planoNexo, 'pix');
      await fixture.whenStable();
      expect(imprimir).not.toHaveBeenCalled();

      botaoVerRecibo()!.click();

      expect(imprimir).toHaveBeenCalledTimes(1);
    } finally {
      imprimir.mockRestore();
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
