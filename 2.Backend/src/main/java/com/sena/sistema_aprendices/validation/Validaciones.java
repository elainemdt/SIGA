package com.sena.sistema_aprendices.validation;

import com.sena.sistema_aprendices.exception.ReglaNegocioException;
import com.sena.sistema_aprendices.model.TipoDocumento;
import java.time.*;
import java.util.regex.Pattern;

public final class Validaciones {
 private static final Pattern LETRAS=Pattern.compile("[\\p{L}\\p{M}]+(?: [\\p{L}\\p{M}]+)*");
 private static final Pattern NUMEROS=Pattern.compile("[0-9]+");
 private static final Pattern ALFA=Pattern.compile("[A-Za-z0-9]+");
 
 private static final LocalDate MIN=LocalDate.of(1900,1,1), MAX=LocalDate.of(2100,12,31);
 private Validaciones(){}
 public static void persona(TipoDocumento tipo,String doc,String nombres,String apellidos,String telefono){
  if(tipo==null) throw new ReglaNegocioException("Selecciona un tipo de documento válido");
  if(doc==null||doc.isBlank()) throw new ReglaNegocioException("El número de documento es obligatorio");
  boolean numerico=switch(tipo){case RC,TI,CC,CE,PPT,PEP,SC->true;default->false;};
  if(numerico?!NUMEROS.matcher(doc).matches():!ALFA.matcher(doc).matches()) throw new ReglaNegocioException("El documento tipo "+tipo+ (numerico?" solo admite números":" solo admite letras y números"));
  if(doc.length()>20) throw new ReglaNegocioException("El documento admite máximo 20 caracteres");
  if(nombres==null||!LETRAS.matcher(nombres.trim()).matches()) throw new ReglaNegocioException("Los nombres solo deben contener letras y espacios");
  if(apellidos==null||!LETRAS.matcher(apellidos.trim()).matches()) throw new ReglaNegocioException("Los apellidos solo deben contener letras y espacios");
  if(telefono!=null&&!telefono.isBlank()&&!NUMEROS.matcher(telefono).matches()) throw new ReglaNegocioException("El teléfono solo admite números");
  if(telefono!=null&&telefono.length()>20) throw new ReglaNegocioException("El teléfono admite máximo 20 dígitos");
 }

 public static void documentoInstructor(String doc){
  if(doc==null||doc.isBlank()) throw new ReglaNegocioException("El documento del instructor es obligatorio");
  if(!NUMEROS.matcher(doc).matches()) throw new ReglaNegocioException("El documento del instructor solo admite números");
  if(doc.length()<6||doc.length()>10) throw new ReglaNegocioException("El documento debe tener entre 6 y 10 dígitos");
 }
 public static void personaSinDocumento(String nombres,String apellidos,String telefono){
  if(nombres==null||!LETRAS.matcher(nombres.trim()).matches()) throw new ReglaNegocioException("Los nombres solo deben contener letras y espacios");
  if(apellidos==null||!LETRAS.matcher(apellidos.trim()).matches()) throw new ReglaNegocioException("Los apellidos solo deben contener letras y espacios");
  if(telefono==null||!telefono.matches("[0-9]{7,10}")) throw new ReglaNegocioException("El teléfono del instructor debe contener entre 7 y 10 números");
 }
 public static void nacimiento(LocalDate f,int edadMin,String tipo){
  if(f==null) throw new ReglaNegocioException("La fecha de nacimiento es obligatoria");
  fecha(f,"La fecha de nacimiento");
  if(f.isAfter(LocalDate.now(ZoneId.of("America/Bogota")))) throw new ReglaNegocioException("La fecha de nacimiento no puede ser futura");
  int edad=Period.between(f,LocalDate.now(ZoneId.of("America/Bogota"))).getYears();
  if(edad<edadMin||edad>=90) throw new ReglaNegocioException(tipo.equals("aprendiz")?"La edad del aprendiz debe ser de 14 a 89 años":"La edad del instructor debe ser de 18 a 89 años");
 }
 public static void fecha(LocalDate f,String campo){ if(f==null||f.isBefore(MIN)||f.isAfter(MAX)) throw new ReglaNegocioException(campo+" debe ser una fecha válida entre 1900 y 2100"); }
 public static void ficha(String n){ if(n==null||!NUMEROS.matcher(n).matches()||n.length()>20) throw new ReglaNegocioException("El número de ficha solo admite números (máximo 20 dígitos)"); }
 public static void programa(String nombre){
  if(nombre==null||nombre.isBlank()) throw new ReglaNegocioException("El nombre del programa de formación es obligatorio");
  String limpio=nombre.trim();
  if(limpio.length()>150) throw new ReglaNegocioException("El nombre del programa admite máximo 150 caracteres");
  if(!LETRAS.matcher(limpio).matches()) throw new ReglaNegocioException("El programa de formación solo debe contener letras y espacios");
 }
 public static void competencia(String c,Integer h){ if(c==null||!NUMEROS.matcher(c).matches()||c.length()>30) throw new ReglaNegocioException("El código de competencia solo admite números"); if(h==null||h<=0) throw new ReglaNegocioException("La duración debe ser mayor que cero horas"); }
 public static void nombreCompetencia(String nombre){ if(nombre==null||!LETRAS.matcher(nombre.trim()).matches()) throw new ReglaNegocioException("El nombre de la competencia solo debe contener letras y espacios"); }
 public static void rango(LocalDate i,LocalDate f){ fecha(i,"La fecha de inicio"); fecha(f,"La fecha de finalización"); if(f.isBefore(i)) throw new ReglaNegocioException("La fecha de finalización no puede ser anterior a la de inicio"); }
}
