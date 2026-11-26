import corpus from "./corpus.mjs";
import {makeHandler} from "./rpc.mjs";
export default {fetch:makeHandler(corpus)};
