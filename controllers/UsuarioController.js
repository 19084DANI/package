import {Usuario} from '../models/Usuario';
import DatabaseService from '../database/DatabaseService';

export class UsuarioController {
    constructor(){
        this.listeners=[];
    }
    
    async initialize(){
        await DatabaseService.initialize();
    }
    
    async obtenerUsuarios(){
        try {
            const data = await DatabaseService.getAll();
            return data.map(u => new Usuario(u.id, u.nombre, u.fecha_creacion));
        } catch (error) {
            console.error('Error al obtener usuarios: ', error);
            throw new Error('No se pudieron cargar los usuarios');
        }
    }

    
    async crearUsuario(nombre){
        try{
            //1. validar datos
            Usuario.validar(nombre);
            //2. insertar en la DB
            const nuevoUsuario = await DatabaseService.add(nombre.trim());
            //3. notificar a los observadores
            this.notifyListeners();
            //4. retornar el usuario creado
            return new Usuario(
                nuevoUsuario.id,
                nuevoUsuario.nombre,
                nuevoUsuario.fecha_creacion
            );
        }catch(error){
            console.error('Error al crear usuario: ', error);
            throw error;
        }
    }
        async actualizarUsuario(id, nuevoNombre) {
        try {
            Usuario.validar(nuevoNombre);

            const actualizado = await DatabaseService.update(id, nuevoNombre.trim());

            this.notifyListeners();

            return new Usuario(
            actualizado.id,
            actualizado.nombre,
            actualizado.fecha_creacion
        );

        } catch (error) {
            console.error('Error al actualizar usuario:', error);
            throw new Error('No se pudo actualizar el usuario');
        }
    }

    //eliminar usuario
    async eliminarUsuario(id) {
        try {
            await DatabaseService.delete(id);

            this.notifyListeners();

            return true;
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            throw new Error('No se pudo eliminar el usuario');
        }
    }
    //sistema de observadores
    addListener(callback){
        this.listeners.push(callback);
    }
    removeListener(callback){
        this.listeners = this.listeners.filter(l => l !== callback);
    }
    notifyListeners(){
        this.listeners.forEach(callback => callback());
    }
}