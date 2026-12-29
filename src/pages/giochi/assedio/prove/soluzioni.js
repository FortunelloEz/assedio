// Una difesa che vince per ogni mappa, trovata da `cerca`: se una modifica al bilanciamento la fa cadere, il test lo dice.
// Da cento in su il numero è un posto sulla strada, dove si schierano le squadre.
export const SOLUZIONI = {
  sentiero: {
    piano: [[30,'arcieri'],[41,'arcieri'],[14,'mangano'],[111,'fanti'],[31,'mangano'],[106,'scudati'],[115,'tiratori'],[27,'mangano'],[25,'mangano'],[3,'brina'],[2,'brina'],[26,'mangano'],[19,'arcieri'],[6,'arcieri'],[1,'mangano'],[109,'tiratori']],
    ferro: [[27,'brina'],[116,'fanti'],[116,'a'],[27,'su'],[116,'su'],[14,'mangano'],[31,'mangano'],[14,'su'],[27,'b'],[31,'su'],[14,'a'],[106,'scudati'],[31,'b'],[2,'brina'],[106,'su'],[2,'su'],[106,'a'],[2,'a'],[13,'mangano'],[109,'tiratori'],[13,'su'],[109,'su'],[13,'b'],[109,'b'],[1,'arcieri'],[26,'brina'],[1,'su'],[26,'su'],[1,'a'],[26,'b'],[111,'fanti'],[10,'mangano'],[111,'su'],[10,'su'],[111,'b'],[10,'a']],
  },
  guado: {
    piano: [[27,'brina'],[107,'fanti'],[27,'su'],[107,'su'],[27,'a'],[107,'a'],[14,'mangano'],[25,'arcieri'],[14,'su'],[14,'a'],[25,'a'],[108,'scudati'],[19,'brina'],[108,'su'],[19,'su'],[108,'b'],[3,'arcieri'],[19,'a'],[17,'mangano'],[118,'tiratori'],[17,'su'],[118,'su'],[17,'a'],[118,'a'],[29,'arcieri'],[36,'brina'],[29,'su'],[36,'su'],[29,'a'],[36,'b'],[116,'fanti'],[20,'mangano'],[116,'su'],[20,'su'],[116,'b'],[20,'a']],
    ferro: [[27,'brina'],[25,'arcieri'],[14,'mangano'],[110,'fanti'],[19,'mangano'],[0,'arcieri'],[108,'fanti'],[27,'su'],[27,'a'],[10,'mangano'],[9,'mangano'],[32,'mangano'],[0,'su'],[118,'fanti'],[33,'mangano'],[3,'brina'],[33,'su'],[9,'su'],[109,'fanti'],[17,'arcieri'],[32,'su'],[25,'su'],[114,'scudati']],
  },
  bivio: {
    piano: [[107,'scudati'],[121,'scudati'],[104,'tiratori'],[12,'arcieri'],[117,'fanti'],[117,'su'],[2,'mangano'],[4,'brina'],[5,'mangano'],[121,'su'],[12,'su'],[24,'mangano'],[117,'b'],[1,'arcieri'],[107,'su'],[24,'su'],[38,'mangano'],[116,'fanti'],[13,'arcieri'],[13,'su'],[32,'arcieri'],[112,'tiratori'],[19,'brina']],
    ferro: [[2,'arcieri'],[105,'fanti'],[110,'tiratori'],[122,'tiratori'],[18,'arcieri'],[34,'mangano'],[1,'mangano'],[115,'fanti'],[110,'su'],[118,'tiratori'],[5,'brina'],[111,'scudati'],[10,'mangano'],[1,'su'],[42,'arcieri'],[120,'fanti'],[105,'su'],[24,'brina'],[103,'tiratori']],
  },
  cinghiale: {
    piano: [[25,'brina'],[25,'su'],[110,'fanti'],[110,'su'],[25,'b'],[110,'a'],[21,'mangano'],[14,'arcieri'],[21,'su'],[14,'su'],[14,'a'],[21,'a'],[104,'fanti'],[20,'brina'],[104,'su'],[20,'su'],[104,'a'],[20,'b'],[11,'mangano'],[103,'tiratori'],[11,'a'],[103,'su'],[11,'b'],[103,'a'],[9,'arcieri'],[17,'brina'],[9,'su'],[17,'su'],[9,'a'],[17,'a'],[111,'fanti'],[15,'mangano'],[111,'su'],[15,'su'],[111,'b'],[15,'b']],
    ferro: [[11,'mangano'],[14,'arcieri'],[25,'brina'],[25,'su'],[14,'su'],[11,'su'],[110,'fanti'],[113,'scudati'],[11,'a'],[14,'b'],[110,'su'],[113,'su'],[110,'b'],[17,'arcieri'],[112,'tiratori'],[25,'b'],[113,'a'],[17,'su'],[15,'brina'],[115,'tiratori'],[112,'su'],[107,'fanti'],[121,'scudati'],[112,'b'],[115,'su'],[115,'b'],[121,'su'],[15,'su'],[107,'su'],[23,'arcieri'],[15,'b'],[121,'a'],[105,'fanti'],[105,'su']],
  },
  moli: {
    piano: [[30,'specchio'],[30,'b'],[33,'brina'],[22,'mangano'],[33,'su'],[121,'tiratori'],[33,'b'],[22,'a'],[22,'a'],[120,'scudati'],[29,'arcieri'],[120,'su'],[29,'su'],[120,'a'],[29,'b'],[11,'specchio'],[116,'fanti'],[11,'su'],[27,'mangano'],[116,'su'],[11,'b'],[116,'b'],[23,'brina'],[20,'mangano'],[23,'su'],[20,'su'],[23,'a'],[20,'a'],[108,'tiratori'],[37,'arcieri'],[108,'su'],[37,'su'],[108,'b'],[37,'b']],
    ferro: [[30,'specchio'],[121,'tiratori'],[30,'su'],[121,'su'],[121,'a'],[33,'brina'],[22,'mangano'],[33,'su'],[22,'su'],[33,'b'],[119,'scudati'],[22,'a'],[120,'scudati'],[29,'arcieri'],[120,'su'],[29,'a'],[120,'a'],[29,'b'],[11,'specchio'],[116,'fanti'],[30,'b'],[11,'su'],[116,'su'],[11,'b'],[116,'b'],[23,'brina'],[20,'mangano'],[23,'su'],[20,'su'],[23,'a'],[20,'a'],[108,'tiratori'],[37,'arcieri'],[108,'su'],[37,'su'],[108,'b'],[37,'b']],
  },
  mercato: {
    piano: [[12,'brina'],[35,'arcieri'],[7,'mulino'],[6,'mangano'],[120,'tiratori'],[13,'brina'],[10,'mangano'],[13,'su'],[11,'brina'],[3,'specchio'],[104,'fanti'],[25,'mangano'],[39,'specchio'],[20,'mulino'],[27,'mangano'],[21,'brina'],[12,'su'],[20,'su'],[5,'brina']],
    ferro: [[13,'arcieri'],[13,'su'],[35,'arcieri'],[112,'tiratori'],[21,'arcieri'],[20,'mangano'],[21,'su'],[6,'arcieri'],[6,'su'],[27,'specchio'],[20,'su'],[7,'brina'],[10,'specchio'],[7,'su'],[112,'su'],[105,'scudati'],[111,'tiratori'],[23,'specchio'],[12,'arcieri'],[10,'su'],[106,'fanti'],[21,'a'],[13,'a'],[11,'mangano']],
  },
  cisterne: {
    piano: [[28,'arcieri'],[118,'tiratori'],[28,'su'],[118,'su'],[28,'a'],[118,'b'],[30,'specchio'],[17,'arcieri'],[20,'brina'],[30,'su'],[30,'b'],[110,'scudati'],[4,'specchio'],[110,'su'],[4,'su'],[110,'b'],[109,'fanti'],[17,'su'],[109,'su'],[17,'a'],[109,'b'],[23,'mangano'],[13,'brina'],[23,'su'],[13,'su'],[23,'a'],[13,'b'],[105,'tiratori'],[24,'specchio'],[105,'su'],[24,'su'],[105,'a'],[24,'b']],
    ferro: [[119,'tiratori'],[28,'arcieri'],[31,'specchio'],[17,'arcieri'],[119,'b'],[28,'su'],[111,'tiratori'],[20,'specchio'],[116,'fanti'],[116,'su'],[111,'a'],[111,'su'],[116,'a'],[17,'su'],[26,'arcieri'],[119,'su'],[28,'b'],[17,'a'],[30,'arcieri'],[122,'fanti'],[26,'su'],[34,'arcieri'],[122,'su'],[13,'mangano'],[30,'a'],[14,'mangano'],[20,'su'],[34,'su']],
  },
  rada: {
    piano: [[8,'arcieri'],[28,'arcieri'],[113,'scudati'],[118,'scudati'],[123,'tiratori'],[8,'su'],[123,'su'],[121,'tiratori'],[34,'brina'],[29,'brina'],[33,'mulino'],[23,'specchio'],[118,'a'],[2,'mangano'],[118,'b'],[6,'specchio'],[13,'mulino'],[28,'a'],[29,'su'],[3,'specchio']],
    ferro: [[8,'arcieri'],[28,'arcieri'],[118,'fanti'],[123,'tiratori'],[8,'su'],[123,'su'],[121,'scudati'],[34,'mangano'],[29,'brina'],[111,'scudati'],[118,'su'],[2,'mangano'],[118,'a'],[29,'su'],[6,'arcieri'],[30,'arcieri'],[13,'specchio'],[28,'su'],[3,'specchio']],
  },
  passo: {
    piano: [[112,'fanti'],[112,'su'],[112,'b'],[37,'arcieri'],[32,'brina'],[33,'specchio'],[37,'su'],[32,'su'],[37,'a'],[32,'a'],[118,'scudati'],[20,'mangano'],[118,'su'],[20,'su'],[118,'a'],[20,'a'],[39,'specchio'],[108,'tiratori'],[39,'su'],[108,'su'],[39,'b'],[108,'a'],[40,'arcieri'],[26,'brina'],[40,'su'],[26,'su'],[40,'b'],[26,'a'],[116,'fanti'],[31,'mangano'],[116,'su'],[31,'su'],[116,'b'],[31,'b']],
    ferro: [[33,'brina'],[115,'tiratori'],[33,'su'],[115,'su'],[33,'b'],[115,'a'],[37,'mangano'],[39,'arcieri'],[37,'su'],[39,'su'],[37,'b'],[39,'b'],[125,'scudati'],[14,'specchio'],[125,'su'],[14,'su'],[125,'a'],[14,'a'],[27,'brina'],[107,'fanti'],[27,'su'],[107,'su'],[27,'b'],[107,'b'],[32,'mangano'],[20,'arcieri'],[32,'su'],[20,'su'],[32,'a'],[20,'a'],[104,'tiratori'],[40,'specchio'],[104,'su'],[40,'su'],[104,'a'],[40,'b']],
  },
  lago: {
    piano: [[27,'specchio'],[31,'brina'],[125,'fanti'],[125,'su'],[125,'b'],[114,'tiratori'],[31,'su'],[1,'arcieri'],[27,'su'],[1,'su'],[114,'su'],[0,'mangano'],[0,'su'],[31,'a'],[26,'arcieri'],[114,'a'],[8,'mangano'],[119,'scudati'],[112,'fanti'],[0,'b'],[18,'specchio'],[18,'su'],[13,'specchio'],[115,'scudati'],[4,'arcieri'],[112,'su'],[18,'b'],[112,'b'],[4,'su'],[30,'arcieri'],[123,'tiratori']],
    ferro: [[27,'brina'],[110,'tiratori'],[27,'su'],[110,'su'],[27,'b'],[110,'b'],[26,'mangano'],[7,'arcieri'],[26,'su'],[26,'b'],[7,'a'],[120,'scudati'],[0,'specchio'],[120,'su'],[0,'su'],[120,'a'],[0,'a'],[17,'brina'],[124,'fanti'],[17,'su'],[124,'su'],[17,'b'],[124,'b'],[15,'mangano'],[4,'arcieri'],[15,'su'],[4,'su'],[15,'a'],[4,'a'],[114,'tiratori'],[30,'specchio'],[114,'su'],[30,'su'],[114,'a'],[30,'b']],
  },
  fuochi: {
    piano: [[29,'specchio'],[121,'tiratori'],[29,'su'],[121,'su'],[29,'b'],[34,'mangano'],[14,'brina'],[34,'su'],[14,'su'],[15,'mangano'],[34,'a'],[14,'b'],[115,'fanti'],[30,'arcieri'],[115,'su'],[121,'a'],[30,'su'],[115,'b'],[6,'specchio'],[30,'b'],[114,'fanti'],[6,'su'],[114,'su'],[6,'b'],[114,'b'],[24,'brina'],[15,'su'],[24,'su'],[15,'b'],[24,'b'],[110,'tiratori'],[4,'arcieri'],[110,'su'],[4,'su'],[110,'a'],[4,'b']],
    ferro: [[30,'specchio'],[14,'specchio'],[15,'mangano'],[116,'tiratori'],[116,'su'],[15,'su'],[116,'b'],[15,'a'],[30,'su'],[30,'b'],[35,'arcieri'],[35,'su'],[35,'a'],[14,'su'],[19,'arcieri'],[34,'specchio'],[34,'su'],[11,'specchio'],[27,'brina'],[19,'su'],[106,'fanti'],[29,'arcieri'],[19,'b'],[106,'su'],[14,'b'],[106,'b'],[11,'su'],[17,'specchio'],[120,'scudati'],[29,'su'],[17,'su'],[34,'b'],[17,'b'],[11,'a']],
  },
  porta: {
    piano: [[29,'arcieri'],[108,'tiratori'],[29,'su'],[108,'su'],[29,'b'],[108,'b'],[31,'brina'],[31,'a'],[20,'specchio'],[33,'arcieri'],[33,'su'],[36,'mangano'],[109,'fanti'],[40,'mangano'],[40,'su'],[36,'su'],[40,'b'],[36,'a'],[111,'tiratori'],[25,'specchio'],[20,'su'],[111,'su'],[25,'su'],[111,'b'],[25,'a']],
    ferro: [[35,'brina'],[106,'tiratori'],[35,'su'],[106,'su'],[35,'b'],[106,'a'],[29,'mangano'],[33,'specchio'],[29,'su'],[33,'su'],[29,'b'],[33,'b'],[124,'scudati'],[27,'arcieri'],[124,'su'],[27,'su'],[124,'a'],[27,'a'],[30,'brina'],[111,'fanti'],[30,'su'],[111,'su'],[30,'a'],[111,'b'],[23,'mangano'],[31,'specchio'],[23,'su'],[31,'su'],[23,'a'],[31,'b'],[104,'tiratori'],[40,'arcieri'],[104,'su'],[40,'su'],[104,'b'],[40,'b']],
  },
  contea: {
    piano: [[25,'specchio'],[113,'fanti'],[25,'su'],[113,'su'],[25,'b'],[113,'b'],[46,'brina'],[45,'mangano'],[46,'su'],[45,'su'],[46,'a'],[45,'a'],[135,'scudati'],[31,'arcieri'],[135,'su'],[31,'su'],[135,'b'],[31,'b'],[30,'specchio'],[112,'tiratori'],[30,'su'],[112,'su'],[30,'a'],[112,'b'],[41,'brina'],[50,'mangano'],[41,'su'],[50,'su'],[41,'b'],[50,'a'],[131,'fanti'],[15,'arcieri'],[131,'su'],[15,'su'],[131,'a'],[15,'b']],
    ferro: [[46,'brina'],[127,'tiratori'],[46,'su'],[46,'a'],[50,'arcieri'],[31,'specchio'],[50,'su'],[31,'su'],[51,'mangano'],[50,'a'],[127,'a'],[133,'fanti'],[31,'b'],[45,'mangano'],[45,'su'],[133,'a'],[45,'b'],[36,'brina'],[108,'fanti'],[36,'su'],[108,'su'],[36,'b'],[108,'b'],[40,'arcieri'],[33,'specchio'],[40,'su'],[33,'su'],[40,'a'],[33,'b'],[134,'tiratori'],[30,'mangano'],[134,'su'],[30,'su'],[134,'b'],[30,'a']],
  },
  boscaglia: {
    piano: [[41,'specchio'],[40,'brina'],[141,'tiratori'],[40,'su'],[35,'arcieri'],[35,'su'],[134,'fanti'],[11,'mangano'],[19,'arcieri'],[140,'scudati'],[140,'su'],[49,'arcieri'],[18,'mangano'],[13,'campo'],[34,'specchio'],[48,'specchio'],[32,'mangano'],[10,'arcieri'],[135,'fanti']],
    ferro: [[113,'tiratori'],[135,'tiratori'],[40,'mangano'],[41,'arcieri'],[41,'su'],[128,'fanti'],[34,'brina'],[132,'fanti'],[19,'specchio'],[48,'mangano'],[132,'su'],[41,'b'],[19,'su'],[13,'arcieri'],[140,'fanti'],[35,'specchio'],[37,'arcieri'],[24,'specchio'],[139,'fanti'],[36,'mangano']],
  },
  lazzaretto: {
    piano: [[44,'arcieri'],[115,'tiratori'],[44,'su'],[115,'su'],[44,'b'],[115,'b'],[30,'mangano'],[22,'specchio'],[30,'su'],[22,'su'],[30,'a'],[22,'a'],[129,'scudati'],[47,'brina'],[129,'su'],[47,'su'],[129,'a'],[47,'b'],[56,'arcieri'],[126,'fanti'],[56,'su'],[126,'su'],[56,'b'],[126,'a'],[37,'mangano'],[25,'specchio'],[37,'su'],[25,'su'],[37,'a'],[25,'b'],[116,'tiratori'],[52,'brina'],[116,'su'],[52,'su'],[116,'b'],[52,'b']],
    ferro: [[30,'brina'],[44,'mangano'],[49,'arcieri'],[35,'arcieri'],[44,'su'],[125,'fanti'],[49,'su'],[49,'a'],[35,'su'],[35,'a'],[26,'mangano'],[52,'specchio'],[125,'su'],[117,'fanti'],[41,'arcieri'],[41,'su'],[52,'su'],[44,'b'],[22,'arcieri'],[56,'mangano'],[22,'su'],[126,'spedalieri'],[29,'arcieri'],[121,'fanti'],[52,'a'],[29,'su'],[41,'a'],[47,'arcieri'],[37,'arcieri']],
  },
  corona: {
    piano: [[42,'arcieri'],[136,'fanti'],[42,'su'],[136,'su'],[42,'a'],[136,'a'],[45,'specchio'],[39,'specchio'],[45,'su'],[39,'su'],[45,'b'],[39,'a'],[110,'scudati'],[33,'brina'],[110,'su'],[33,'su'],[110,'b'],[33,'a'],[31,'specchio'],[130,'tiratori'],[31,'su'],[130,'su'],[31,'a'],[130,'b'],[29,'mangano'],[36,'specchio'],[29,'su'],[36,'su'],[29,'b'],[36,'a'],[112,'fanti'],[40,'brina'],[112,'su'],[40,'su'],[112,'b'],[40,'a']],
    ferro: [[42,'arcieri'],[106,'tiratori'],[42,'su'],[106,'b'],[42,'a'],[106,'a'],[45,'mangano'],[40,'brina'],[45,'su'],[40,'su'],[135,'fanti'],[45,'a'],[40,'b'],[128,'scudati'],[18,'specchio'],[128,'su'],[18,'su'],[128,'b'],[29,'brina'],[18,'b'],[32,'arcieri'],[107,'fanti'],[32,'su'],[107,'su'],[32,'b'],[107,'a'],[39,'mangano'],[11,'brina'],[39,'su'],[11,'su'],[39,'b'],[11,'a'],[124,'tiratori'],[34,'specchio'],[124,'su'],[34,'su'],[124,'b'],[34,'a']],
  },
}
