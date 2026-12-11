#!/bin/bash
# ./run.sh <label> <first seed> <chunks> <games per chunk> <sim args...>   One process per chunk, output in out/<label>/.
label=$1; seed=$2; chunks=$3; per=$4; shift 4
mkdir -p out/$label
for ((c=0; c<chunks; c++)); do
  s=$((seed+c*per))
  node sim.ts --games $per --seed0 $s --out out/$label/s$s.jsonl "$@" &
done
wait
