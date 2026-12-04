import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PagamentoPix } from './pagamento-pix';

describe('PagamentoPix', () => {
  let component: PagamentoPix;
  let fixture: ComponentFixture<PagamentoPix>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PagamentoPix],
    }).compileComponents();

    fixture = TestBed.createComponent(PagamentoPix);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each([
    {
      cenario: 'copia pelo ícone e confirma a cópia',
      seletor: 'button[aria-label="Copiar código Pix"]',
      permissaoNegada: false,
      aviso: 'Código copiado.',
    },
    {
      cenario: 'orienta a cópia manual quando o botão tenta copiar sem permissão',
      seletor: 'button.pix-copy-btn',
      permissaoNegada: true,
      aviso: 'Selecione o código acima e copie manualmente.',
    },
  ])('$cenario', async ({ seletor, permissaoNegada, aviso }) => {
    const tela = fixture.nativeElement as HTMLElement;
    const campo = tela.querySelector<HTMLInputElement>('#codigo-pix')!;
    const status = tela.querySelector<HTMLElement>('[role="status"]')!;
    const writeText = vi.fn<Clipboard['writeText']>().mockResolvedValue(undefined);
    if (permissaoNegada) {
      writeText.mockRejectedValue(new DOMException('Permissão negada', 'NotAllowedError'));
    }

    const clipboardOriginal = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    try {
      expect(campo.value.trim()).not.toBe('');
      expect(status.textContent?.trim()).toBe('');

      tela.querySelector<HTMLButtonElement>(seletor)!.click();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(status.textContent?.trim()).toBe(aviso);
      });
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(writeText).toHaveBeenCalledWith(campo.value);
    } finally {
      if (clipboardOriginal) {
        Object.defineProperty(navigator, 'clipboard', clipboardOriginal);
      } else {
        Reflect.deleteProperty(navigator, 'clipboard');
      }
    }
  });

  it('solicita a conclusão do pagamento quando a pessoa clica no botão', () => {
    let quantidadeDeSolicitacoes = 0;

    fixture.componentInstance.conclusaoSolicitada.subscribe(() => {
      quantidadeDeSolicitacoes++;
    });

    const tela = fixture.nativeElement as HTMLElement;
    const botao = tela.querySelector<HTMLButtonElement>('.concluir')!;

    botao.click();

    expect(quantidadeDeSolicitacoes).toBe(1);
  });
});
