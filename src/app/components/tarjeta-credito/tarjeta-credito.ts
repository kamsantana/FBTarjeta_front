import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TarjetaService } from '../../services/tarjeta';

@Component({
  selector: 'app-tarjeta-credito',
  standalone: true,
  templateUrl: './tarjeta-credito.html',
  styleUrls: ['./tarjeta-credito.css'],
  imports: [CommonModule, ReactiveFormsModule]
})
export class TarjetaCredito implements OnInit {
  form: FormGroup;
  listTarjetas: any[] = [];
  loading: boolean = false;
  id: number | undefined;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private _tarjetaService: TarjetaService,
    private cdRef: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      titular: ['', [Validators.required]],
      numeroTarjeta: ['', [Validators.required, Validators.maxLength(16), Validators.minLength(16)]],
      fechaExpiracion: ['', [Validators.required, Validators.maxLength(5), Validators.minLength(5)]],
      cvv: ['', [Validators.required, Validators.maxLength(3), Validators.minLength(3)]]
    });
  }

  ngOnInit(): void {
    this.obtenerTarjetas();
  }

  obtenerTarjetas() {
    console.log('🔄 Obteniendo tarjetas...');
    this.loading = true;
    
    this._tarjetaService.getListTarjetas().subscribe({
      next: (data) => {
        console.log('✅ Datos recibidos:', data);
        this.listTarjetas = this.formatearTarjetas(data);
        
        setTimeout(() => {
          this.loading = false;
          this.cdRef.detectChanges();
        }, 0);
        
        this.toastr.success('Tarjetas cargadas correctamente', 'Éxito');
      },
      error: (error) => {
        console.error('❌ Error al obtener tarjetas:', error);
        
        setTimeout(() => {
          this.loading = false;
          this.cdRef.detectChanges();
        }, 0);
        
        this.toastr.error('Error al cargar tarjetas', 'Error');
      }
    });
  }

  private formatearTarjetas(tarjetas: any[]): any[] {
    if (!tarjetas || !Array.isArray(tarjetas)) {
      console.warn('⚠️ No hay datos o no es array');
      return [];
    }
    
    return tarjetas.map(tarjeta => ({
      id: tarjeta.Id || tarjeta.id || 0,
      titular: tarjeta.Titular || tarjeta.titular || '',
      numeroTarjeta: tarjeta.NumeroTarjeta || tarjeta.numeroTarjeta || '',
      fechaExpiracion: tarjeta.FechaExpiracion || tarjeta.fechaExpiracion || '',
      cvv: tarjeta.CVV || tarjeta.cvv || ''
    }));
  }

  agregarTarjeta() {
    if (this.form.invalid) {
      this.toastr.error('Por favor complete todos los campos correctamente', 'Error de Validación');
      this.form.markAllAsTouched();
      return;
    }

    const titular = (this.form.get('titular')?.value || '').trim();
    const numeroTarjeta = (this.form.get('numeroTarjeta')?.value || '').replace(/\s/g, '').replace(/-/g, '');
    const fechaExpiracion = (this.form.get('fechaExpiracion')?.value || '').trim().toUpperCase();
    const cvv = (this.form.get('cvv')?.value || '').trim();

    if (numeroTarjeta.length !== 16 || !/^\d{16}$/.test(numeroTarjeta)) {
      this.toastr.error('El número de tarjeta debe tener exactamente 16 dígitos numéricos', 'Error');
      return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fechaExpiracion)) {
      this.toastr.error('Formato de fecha debe ser MM/YY (ej: 12/25)', 'Error');
      return;
    }

    if (!/^\d{3}$/.test(cvv)) {
      this.toastr.error('CVV debe ser 3 dígitos numéricos', 'Error');
      return;
    }

    const tarjetaParaBackend: any = {
      Titular: titular,
      NumeroTarjeta: numeroTarjeta,
      FechaExpiracion: fechaExpiracion,
      CVV: cvv
    };
    
    if (this.id) {
      tarjetaParaBackend.Id = this.id;
    }
    
    this.loading = true;
    this.cdRef.detectChanges();
    
    if (this.id) {
      this._tarjetaService.updateTarjeta(this.id, tarjetaParaBackend).subscribe({
        next: (response) => {
          console.log('Tarjeta actualizada:', response);
          this.toastr.warning('La tarjeta fue actualizada con éxito!', 'Tarjeta Actualizada');
          
          setTimeout(() => {
            this.resetForm();
            this.obtenerTarjetas();
          }, 0);
        },
        error: (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error('Error al actualizar tarjeta', 'Error');
          
          setTimeout(() => {
            this.loading = false;
            this.cdRef.detectChanges();
          }, 0);
        }
      });
    } else {
      this._tarjetaService.saveTarjeta(tarjetaParaBackend).subscribe({
        next: (response) => {
          console.log('Tarjeta guardada:', response);
          this.toastr.success('La tarjeta fue registrada con éxito!', 'Tarjeta Registrada');
          
          setTimeout(() => {
            this.resetForm();
            this.obtenerTarjetas();
          }, 0);
        },
        error: (error) => {
          console.error('Error al guardar:', error);
          this.toastr.error('Error al registrar tarjeta', 'Error');
          
          setTimeout(() => {
            this.loading = false;
            this.cdRef.detectChanges();
          }, 0);
        }
      });
    }
  }

  private resetForm() {
    setTimeout(() => {
      this.form.reset();
      this.id = undefined;
      this.loading = false;
      this.cdRef.detectChanges();
    }, 0);
  }

  eliminarTarjeta(id: number) {

    this._tarjetaService.deleteTarjeta(id).subscribe({
      next: () => {
        this.toastr.error('La tarjeta fue eliminada con éxito!', 'Tarjeta Eliminada');
        this.obtenerTarjetas();
      },
      error: (error) => {
        this.toastr.error('Error al eliminar tarjeta', 'Error');
      }
    });
  }

  editarTarjeta(tarjeta: any) {
    console.log('✏️ Editando tarjeta:', tarjeta);
    this.id = tarjeta.id;
    
    setTimeout(() => {
      this.form.patchValue({
        titular: tarjeta.titular,
        numeroTarjeta: tarjeta.numeroTarjeta,
        fechaExpiracion: tarjeta.fechaExpiracion,
        cvv: tarjeta.cvv
      });
      this.cdRef.detectChanges();
    }, 0);
  }

  // Getters para validación en template
  get titular() { return this.form.get('titular'); }
  get numeroTarjeta() { return this.form.get('numeroTarjeta'); }
  get fechaExpiracion() { return this.form.get('fechaExpiracion'); }
  get cvv() { return this.form.get('cvv'); }
}