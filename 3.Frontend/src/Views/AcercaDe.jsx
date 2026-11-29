
// AcercaDe.jsx
// Información general del Sistema Integral de Gestión de Aprendices.

import {
  Info,
  Layers,
  Target,
  Code,
  Database,
  Server,
  Monitor,
  GitBranch,
  ShieldCheck
} from 'lucide-react';

import Header from '../Components/Header';
import Card from '../Components/Card';

const DATOS = [
  ['Versión', '1.0.0'],
  ['Base de datos', 'MySQL 8.4 LTS'],
  ['Comunicación', 'API REST mediante JSON']
];

const MODULOS = [
  ['Usuarios', 'Administra la información básica de las personas registradas.'],
  ['Aprendices', 'Permite gestionar los aprendices vinculados al proceso de formación.'],
  ['Instructores', 'Administra la información de los instructores responsables de la formación.'],
  ['Fichas', 'Gestiona los grupos de formación, sus programas, jornadas e instructores.'],
  ['Competencias', 'Administra las competencias relacionadas con los programas de formación.'],
  ['Evaluaciones', 'Permite registrar y consultar las calificaciones y resultados de los aprendices.'],
  ['Dashboard', 'Presenta un resumen general de la información y los indicadores del sistema.']
];

const TECNOLOGIAS = [
  {
    nombre: 'React + Vite',
    descripcion: 'Desarrollo de la interfaz web.',
    icono: Monitor
  },
  {
    nombre: 'Java 21 + Spring Boot',
    descripcion: 'Desarrollo del backend y la API REST.',
    icono: Server
  },
  {
    nombre: 'Spring Data JPA',
    descripcion: 'Acceso y persistencia de los datos.',
    icono: Database
  },
  {
    nombre: 'MySQL 8.4 LTS',
    descripcion: 'Almacenamiento de la información.',
    icono: Database
  },
  {
    nombre: 'Postman',
    descripcion: 'Pruebas de los endpoints.',
    icono: ShieldCheck
  },
  {
    nombre: 'Swagger / OpenAPI',
    descripcion: 'Documentación de la API REST.',
    icono: Code
  },
  {
    nombre: 'Git y GitHub',
    descripcion: 'Control de versiones y almacenamiento del código.',
    icono: GitBranch
  }
];

const CAPAS = [
  ['Frontend', 'React presenta la información y permite interactuar con el sistema.'],
  ['Backend', 'Spring Boot recibe las solicitudes, aplica las reglas y procesa la información.'],
  ['Base de datos', 'MySQL almacena los registros y sus relaciones.']
];

export default function AcercaDe() {
  return (
    <div className="acerca-container">

      <Header
        etiqueta="INFORMACIÓN"
        titulo="Acerca de SIGA"
        descripcion="Conoce el propósito, funcionamiento y tecnologías del sistema."
      />

      {/* Presentación del sistema */}
      <Card
        className="info-panel"
        titulo="Sistema Integral de Gestión de Aprendices"
        subtitulo="Una plataforma para organizar la información de los procesos de formación."
        icono={Info}
      >
        <div className="acerca-presentacion">
          <div className="acerca-logo">
            <Layers size={34} />
          </div>

          <div>
            <h2>SIGA</h2>
            <p>Gestión de información académica en un solo lugar.</p>
          </div>
        </div>

        <p className="about-text">
          SIGA es una aplicación web desarrollada para centralizar y
          administrar la información de aprendices, instructores, fichas,
          competencias y evaluaciones de un centro de formación.
          Permite organizar los registros y facilitar su consulta
          desde una sola plataforma.
        </p>

        <div className="detail-grid">
          {DATOS.map(([etiqueta, valor]) => (
            <div className="detail-item" key={etiqueta}>
              <span>{etiqueta}</span>
              <b>{valor}</b>
            </div>
          ))}
        </div>
      </Card>

      {/* Objetivo */}
      <Card
        className="info-panel"
        titulo="Objetivo del sistema"
        subtitulo="¿Para qué se desarrolló SIGA?"
        icono={Target}
      >
        <p className="about-text">
          Desarrollar un sistema web integral que facilite la administración
          de la información académica, aplicando fundamentos de programación,
          arquitectura por capas, desarrollo de API REST, persistencia de datos
          e integración entre frontend, backend y base de datos.
        </p>
      </Card>

      {/* Módulos */}
      <Card
        className="info-panel"
        titulo="Módulos del sistema"
        subtitulo="Funcionalidades principales de la aplicación."
        icono={Layers}
      >
        <div className="acerca-modulos">
          {MODULOS.map(([titulo, texto], index) => (
            <div className="acerca-modulo" key={titulo}>
              <div className="acerca-modulo-numero">
                {index + 1}
              </div>

              <div>
                <b>{titulo}</b>
                <p>{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tecnologías */}
      <Card
        className="info-panel"
        titulo="Tecnologías utilizadas"
        subtitulo="Herramientas y tecnologías empleadas en el desarrollo."
        icono={Code}
      >
        <div className="acerca-tecnologias">
          {TECNOLOGIAS.map(({ nombre, descripcion, icono: Icono }) => (
            <div className="acerca-tecnologia" key={nombre}>
              <div className="acerca-tecnologia-icono">
                <Icono size={21} />
              </div>

              <div>
                <b>{nombre}</b>
                <p>{descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Arquitectura */}
      <Card
        className="info-panel"
        titulo="Arquitectura del sistema"
        subtitulo="Comunicación entre los componentes de la aplicación."
        icono={Server}
      >
        <p className="about-text">
          SIGA utiliza una arquitectura cliente-servidor. React se comunica
          con Spring Boot mediante solicitudes HTTP a una API REST.
          El backend procesa las solicitudes y consulta o almacena
          la información en MySQL.
        </p>

        <div className="acerca-arquitectura">
          {CAPAS.map(([titulo, texto], index) => (
            <div className="acerca-capa" key={titulo}>
              <div className="acerca-capa-numero">
                {index + 1}
              </div>

              <div>
                <b>{titulo}</b>
                <p>{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Condiciones del prototipo */}
      <Card
        className="info-panel"
        titulo="Información del prototipo"
        subtitulo="Condiciones de funcionamiento de esta entrega."
        icono={ShieldCheck}
      >
        <p className="about-text">
          Esta aplicación corresponde a un prototipo educativo desarrollado
          con fines académicos. No implementa inicio de sesión, autenticación
          JWT ni roles y permisos, de acuerdo con las condiciones establecidas
          en la guía del proyecto.
        </p>

        <div className="acerca-nota">
          <ShieldCheck size={20} />
          <p>
            El sistema está destinado a pruebas y demostraciones académicas.
            No debe exponerse públicamente ni utilizarse con información
            personal real sin incorporar los controles de seguridad y
            privacidad necesarios.
          </p>
        </div>
      </Card>

      <div className="acerca-final">
        <b>SIGA · Sistema Integral de Gestión de Aprendices</b>
        <span>Versión 1.0.0</span>
      </div>

    </div>
  );
}
